from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db import get_db
from app.models.models import User, Project, ProjectFeedback, BulkOrder, BOMItem, PricePoint
from app.schemas.api_schemas import (
    MarketplaceItemOut,
    ProjectDetailOut,
    ProjectOut,
    RequirementOut,
    SubsystemOut,
    InterfaceOut,
    RiskOut,
    RoadmapStageOut,
    RuleFindingOut,
    FeedbackCreate,
    FeedbackOut,
    BulkOrderCreate,
    BulkOrderStatusUpdate,
    BulkOrderOut,
)
from app.api.deps import get_current_user
from app.services.cost_engine import CostEngine
from app.pipeline.orchestrator import GenerationPipeline

router = APIRouter(prefix="/marketplace", tags=["Marketplace & Showcase"])

DISCLAIMER_TEXT = (
    "AI-generated preliminary draft. Not an engineering certification, "
    "not a quotation, and not a safety or regulatory approval. "
    "Have a qualified engineer review before building or selling anything."
)


def serialize_feedback(f: ProjectFeedback) -> FeedbackOut:
    return FeedbackOut(
        id=f.id,
        project_id=f.project_id,
        project_title=f.project.title if f.project else None,
        client_id=f.client_id,
        client_email=f.client.email if f.client else None,
        client_company=f.client.company_name if f.client else None,
        comment=f.comment,
        status=f.status,
        manufacturer_response=f.manufacturer_response,
        video_url=f.video_url,
        created_at=str(f.created_at),
        updated_at=str(f.updated_at),
    )


def serialize_order(o: BulkOrder) -> BulkOrderOut:
    return BulkOrderOut(
        id=o.id,
        project_id=o.project_id,
        project_title=o.project.title if o.project else None,
        client_id=o.client_id,
        client_email=o.client.email if o.client else None,
        client_company=o.client.company_name if o.client else None,
        manufacturer_id=o.manufacturer_id,
        manufacturer_company=o.manufacturer.company_name if o.manufacturer else None,
        feedback_id=o.feedback_id,
        quantity=o.quantity,
        target_unit_price_inr=o.target_unit_price_inr,
        total_estimated_inr=o.total_estimated_inr,
        delivery_location=o.delivery_location,
        contact_phone=o.contact_phone,
        company_name=o.company_name,
        notes=o.notes,
        status=o.status,
        created_at=str(o.created_at),
        updated_at=str(o.updated_at),
    )


@router.get("", response_model=List[MarketplaceItemOut])
def list_marketplace_projects(
    domain: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """
    Public explore showcase of all published innovative hardware projects.
    Available to clients, explorers, and the public.
    """
    query = db.query(Project).filter(Project.is_published.is_(True))
    if domain:
        query = query.filter(Project.domain == domain)
    projects = query.order_by(Project.published_at.desc(), Project.created_at.desc()).all()

    items = []
    for p in projects:
        # Calculate budget range for card display
        bom_records = (
            db.query(BOMItem, PricePoint)
            .outerjoin(PricePoint, BOMItem.component_id == PricePoint.component_id)
            .filter(BOMItem.project_id == p.id)
            .all()
        )
        bom_dicts = [
            {
                "quantity": bi.quantity,
                "low_inr": pp.low_inr if pp else 0.0,
                "high_inr": pp.high_inr if pp else 0.0,
            }
            for bi, pp in bom_records
        ]
        budget = CostEngine.calculate_budget(bom_dicts) if bom_dicts else {}
        grand_total = budget.get("grand_total_inr", [0.0, 0.0])

        items.append(
            MarketplaceItemOut(
                id=p.id,
                title=p.title,
                idea_text=p.idea_text,
                domain=p.domain,
                status=p.status,
                safety_flag=p.safety_flag,
                published_at=str(p.published_at) if p.published_at else None,
                video_url=p.video_url,
                video_title=p.video_title,
                video_description=p.video_description,
                manufacturer_id=p.owner_id,
                manufacturer_email=p.owner.email if p.owner else None,
                manufacturer_company=p.owner.company_name if p.owner else None,
                grand_total_inr=grand_total,
                bom_item_count=len(bom_records),
                feedback_count=len(p.feedbacks),
                created_at=str(p.created_at),
            )
        )
    return items


@router.get("/{project_id}", response_model=ProjectDetailOut)
def get_marketplace_project_detail(
    project_id: str,
    db: Session = Depends(get_db),
):
    """
    Public or client review view of a published innovative project.
    """
    project = (
        db.query(Project)
        .filter(Project.id == project_id, Project.is_published.is_(True))
        .first()
    )
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": {"code": "not_found", "message": "Project not found or not published on marketplace."}},
        )

    bom_records = (
        db.query(BOMItem, PricePoint)
        .outerjoin(PricePoint, BOMItem.component_id == PricePoint.component_id)
        .filter(BOMItem.project_id == project.id)
        .all()
    )
    bom_item_dicts = []
    for bi, pp in bom_records:
        bom_item_dicts.append({
            "id": bi.id,
            "component_id": bi.component_id,
            "name": bi.component.name if bi.component else f"Component {bi.component_id}",
            "quantity": bi.quantity,
            "role_in_design": bi.role_in_design,
            "confidence": bi.confidence,
            "source_type": bi.source_type,
            "low_inr": pp.low_inr if pp else 0.0,
            "high_inr": pp.high_inr if pp else 0.0,
            "price_verified": pp.price_verified if pp else False,
            "checked_on": str(pp.checked_on) if (pp and pp.checked_on) else None,
            "source_note": pp.source_note if pp else "placeholder",
        })

    budget = CostEngine.calculate_budget(bom_item_dicts)

    clarifications = [
        {"id": c.id, "question": c.question, "answer": c.answer, "position": c.position}
        for c in project.clarifications
    ]

    requirements = [
        RequirementOut(
            id=r.id,
            kind=r.kind,
            text=r.text,
            priority=r.priority,
            source_type=r.source_type,
        )
        for r in project.requirements
    ]

    subsystems = [
        SubsystemOut(
            id=s.id,
            name=s.name,
            purpose=s.purpose,
            maps_to_requirement_ids=s.maps_to_requirement_ids or [],
        )
        for s in project.subsystems
    ]

    interfaces = [
        InterfaceOut(
            id=i.id,
            from_subsystem=i.from_subsystem,
            to_subsystem=i.to_subsystem,
            description=i.description,
        )
        for i in project.interfaces
    ]

    risks = [
        RiskOut(
            id=r.id,
            title=r.title,
            severity=r.severity,
            reason=r.reason,
            needs_expert=r.needs_expert,
        )
        for r in project.risks
    ]

    roadmap = [
        RoadmapStageOut(
            id=rm.id,
            position=rm.position,
            title=rm.title,
            deliverable=rm.deliverable,
            duration_note=rm.duration_note,
        )
        for rm in project.roadmap_stages
    ]

    findings = [
        RuleFindingOut(
            id=rf.id,
            rule_id=rf.rule_id,
            status=rf.status,
            note=rf.note,
        )
        for rf in project.rule_findings
    ]

    safety_warning = None
    if project.safety_flag:
        pipeline = GenerationPipeline(db)
        _, warning, _ = pipeline.rules_engine.check_safety_domain(project.idea_text)
        safety_warning = warning or "Safety-critical domain detected. Expert engineer review is required."

    return ProjectDetailOut(
        project=ProjectOut(
            id=project.id,
            title=project.title,
            domain=project.domain,
            status=project.status,
            safety_flag=project.safety_flag,
            is_published=project.is_published,
            published_at=str(project.published_at) if project.published_at else None,
            video_url=project.video_url,
            video_title=project.video_title,
            video_description=project.video_description,
            created_at=str(project.created_at),
            updated_at=str(project.updated_at),
        ),
        idea_text=project.idea_text,
        clarifications=clarifications,
        requirements=requirements,
        subsystems=subsystems,
        interfaces=interfaces,
        bom=budget,
        risks=risks,
        roadmap=roadmap,
        rule_findings=findings,
        safety_warning=safety_warning,
        disclaimer=DISCLAIMER_TEXT,
    )


# -------------------------------------------------------------------------
# Client Feedback / Modification Requests Loop
# -------------------------------------------------------------------------

@router.get("/client/feedbacks", response_model=List[FeedbackOut])
def list_client_feedbacks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Client tracks their submitted modification requests and checks if
    the manufacturer has resolved them with a demo video.
    """
    feedbacks = (
        db.query(ProjectFeedback)
        .filter(ProjectFeedback.client_id == current_user.id)
        .order_by(ProjectFeedback.created_at.desc())
        .all()
    )
    return [serialize_feedback(f) for f in feedbacks]


@router.get("/{project_id}/feedbacks", response_model=List[FeedbackOut])
def get_public_project_feedbacks(
    project_id: str,
    db: Session = Depends(get_db),
):
    """
    Public listing of client modification requests and manufacturer video proofs for a published product.
    """
    project = db.query(Project).filter(Project.id == project_id, Project.is_published.is_(True)).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": {"code": "not_found", "message": "Project not found or not published."}},
        )
    feedbacks = (
        db.query(ProjectFeedback)
        .filter(ProjectFeedback.project_id == project.id)
        .order_by(ProjectFeedback.created_at.desc())
        .all()
    )
    return [serialize_feedback(f) for f in feedbacks]


@router.post("/{project_id}/feedback", response_model=FeedbackOut)
def submit_project_feedback(
    project_id: str,
    req: FeedbackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Client or explorer submits a modification request on a published product.
    """
    project = db.query(Project).filter(Project.id == project_id, Project.is_published.is_(True)).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": {"code": "not_found", "message": "Project not found or not published."}},
        )

    feedback = ProjectFeedback(
        project_id=project.id,
        client_id=current_user.id,
        comment=req.comment.strip(),
        status="pending",
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return serialize_feedback(feedback)


# -------------------------------------------------------------------------
# Bulk Orders
# -------------------------------------------------------------------------

@router.post("/{project_id}/orders", response_model=BulkOrderOut)
def submit_bulk_order(
    project_id: str,
    req: BulkOrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Client places a bulk order inquiry for an innovative product.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": {"code": "not_found", "message": "Project not found."}},
        )

    # Calculate total estimate if target unit price is provided
    total_est = (req.quantity * req.target_unit_price_inr) if req.target_unit_price_inr else None

    order = BulkOrder(
        project_id=project.id,
        client_id=current_user.id,
        manufacturer_id=project.owner_id,
        feedback_id=req.feedback_id,
        quantity=req.quantity,
        target_unit_price_inr=req.target_unit_price_inr,
        total_estimated_inr=total_est,
        delivery_location=req.delivery_location.strip(),
        contact_phone=req.contact_phone.strip(),
        company_name=req.company_name.strip() if req.company_name else current_user.company_name,
        notes=req.notes.strip() if req.notes else None,
        status="inquiry",
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return serialize_order(order)


@router.get("/client/orders", response_model=List[BulkOrderOut])
def list_client_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Client lists all bulk orders they have submitted.
    """
    orders = (
        db.query(BulkOrder)
        .filter(BulkOrder.client_id == current_user.id)
        .order_by(BulkOrder.created_at.desc())
        .all()
    )
    return [serialize_order(o) for f, o in zip(orders, orders)]


@router.get("/manufacturer/orders", response_model=List[BulkOrderOut])
def list_manufacturer_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Manufacturer lists all bulk orders received from clients.
    """
    orders = (
        db.query(BulkOrder)
        .filter(BulkOrder.manufacturer_id == current_user.id)
        .order_by(BulkOrder.created_at.desc())
        .all()
    )
    return [serialize_order(o) for o in orders]


@router.patch("/orders/{order_id}/status", response_model=BulkOrderOut)
def update_order_status(
    order_id: str,
    req: BulkOrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Manufacturer or Admin updates bulk order status (e.g. confirmed, in_production).
    """
    order = db.query(BulkOrder).filter(BulkOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": {"code": "not_found", "message": "Order not found."}},
        )

    if order.manufacturer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": {"code": "permission_denied", "message": "Only the project manufacturer can update order status."}},
        )

    order.status = req.status
    db.commit()
    db.refresh(order)
    return serialize_order(order)
