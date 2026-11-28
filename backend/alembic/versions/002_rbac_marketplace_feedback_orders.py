"""RBAC, marketplace publishing, feedback modification requests, and bulk orders

Revision ID: 002_rbac_marketplace
Revises: 001_initial_schema
Create Date: 2026-11-29 01:05:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "002_rbac_marketplace"
down_revision: Union[str, None] = "001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Add fields to users
    op.add_column("users", sa.Column("company_name", sa.String(255), nullable=True))
    op.add_column("users", sa.Column("phone", sa.String(50), nullable=True))

    # 2. Add fields to projects
    op.add_column("projects", sa.Column("is_published", sa.Boolean(), nullable=False, server_default=sa.false()))
    op.add_column("projects", sa.Column("published_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("projects", sa.Column("video_url", sa.Text(), nullable=True))
    op.add_column("projects", sa.Column("video_title", sa.String(255), nullable=True))
    op.add_column("projects", sa.Column("video_description", sa.Text(), nullable=True))
    op.add_column("projects", sa.Column("video_added_at", sa.DateTime(timezone=True), nullable=True))
    op.create_index("ix_projects_is_published", "projects", ["is_published"])

    # 3. Create project_feedbacks table
    op.create_table(
        "project_feedbacks",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("project_id", sa.String(36), sa.ForeignKey("projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("client_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("comment", sa.Text(), nullable=False),
        sa.Column("status", sa.String(50), nullable=False, server_default="pending"),
        sa.Column("manufacturer_response", sa.Text(), nullable=True),
        sa.Column("video_url", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_project_feedbacks_project_id", "project_feedbacks", ["project_id"])
    op.create_index("ix_project_feedbacks_client_id", "project_feedbacks", ["client_id"])

    # 4. Create bulk_orders table
    op.create_table(
        "bulk_orders",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("project_id", sa.String(36), sa.ForeignKey("projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("client_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("manufacturer_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("feedback_id", sa.String(36), sa.ForeignKey("project_feedbacks.id", ondelete="SET NULL"), nullable=True),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.Column("target_unit_price_inr", sa.Float(), nullable=True),
        sa.Column("total_estimated_inr", sa.Float(), nullable=True),
        sa.Column("delivery_location", sa.String(255), nullable=False),
        sa.Column("contact_phone", sa.String(50), nullable=False),
        sa.Column("company_name", sa.String(255), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("status", sa.String(50), nullable=False, server_default="inquiry"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_bulk_orders_project_id", "bulk_orders", ["project_id"])
    op.create_index("ix_bulk_orders_client_id", "bulk_orders", ["client_id"])
    op.create_index("ix_bulk_orders_manufacturer_id", "bulk_orders", ["manufacturer_id"])


def downgrade() -> None:
    op.drop_table("bulk_orders")
    op.drop_table("project_feedbacks")
    op.drop_index("ix_projects_is_published", "projects")
    op.drop_column("projects", "video_added_at")
    op.drop_column("projects", "video_description")
    op.drop_column("projects", "video_title")
    op.drop_column("projects", "video_url")
    op.drop_column("projects", "published_at")
    op.drop_column("projects", "is_published")
    op.drop_column("users", "phone")
    op.drop_column("users", "company_name")
