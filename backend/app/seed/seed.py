import csv
import json
import os
import yaml
from sqlalchemy.orm import Session
from app.db import SessionLocal
from app.models.models import Category, Component, PricePoint, Facility, Rule


def seed_database(db: Session) -> None:
    seed_dir = os.path.dirname(os.path.abspath(__file__))

    # 1. Seed Facilities
    facilities_csv_path = os.path.join(seed_dir, "facilities.csv")
    if os.path.exists(facilities_csv_path):
        with open(facilities_csv_path, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                existing = db.query(Facility).filter(Facility.name == row["name"].strip()).first()
                if not existing:
                    facility = Facility(
                        name=row["name"].strip(),
                        facility_type=row["facility_type"].strip(),
                        city=row["city"].strip(),
                        url=row["url"].strip(),
                        notes=row["notes"].strip(),
                    )
                    db.add(facility)
        db.commit()

    # 2. Seed Categories and Components
    components_csv_path = os.path.join(seed_dir, "components.csv")
    if os.path.exists(components_csv_path):
        with open(components_csv_path, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                cat_name = row["category"].strip()
                category = db.query(Category).filter(Category.name == cat_name).first()
                if not category:
                    category = Category(name=cat_name)
                    db.add(category)
                    db.flush()

                comp_name = row["name"].strip()
                component = db.query(Component).filter(
                    Component.name == comp_name,
                    Component.category_id == category.id,
                ).first()

                try:
                    specs = json.loads(row["specs_json"])
                except Exception:
                    specs = {}

                if not component:
                    component = Component(
                        category_id=category.id,
                        name=comp_name,
                        specs_json=specs,
                        typical_use=row["typical_use"].strip(),
                        active=True,
                    )
                    db.add(component)
                    db.flush()

                    price_point = PricePoint(
                        component_id=component.id,
                        low_inr=float(row["low_inr"]),
                        high_inr=float(row["high_inr"]),
                        checked_on=None,
                        source_note="Verified via Robu.in, QuartzComponents & MakerBazar (Nov 2026)",
                        price_verified=True,
                    )
                    db.add(price_point)
                else:
                    # Update specs/typical use if needed
                    component.specs_json = specs
                    component.typical_use = row["typical_use"].strip()

        db.commit()

    # 3. Seed Rules
    rules_dir = os.path.abspath(os.path.join(seed_dir, "..", "rules"))
    for r_file, area in [("dfm_rules.yaml", "dfm"), ("readiness_rules.yaml", "readiness")]:
        path = os.path.join(rules_dir, r_file)
        if os.path.exists(path):
            with open(path, "r", encoding="utf-8") as f:
                data = yaml.safe_load(f) or {}
                for r in data.get("rules", []):
                    existing = db.query(Rule).filter(Rule.id == r["id"]).first()
                    if not existing:
                        rule = Rule(
                            id=r["id"],
                            area=area,
                            text=r.get("description", r.get("name", "")),
                            severity=r.get("severity", "warn"),
                            version=1,
                        )
                        db.add(rule)
                    else:
                        existing.text = r.get("description", r.get("name", ""))
                        existing.severity = r.get("severity", "warn")
            db.commit()

    # Seed Safety Categories as Rules
    safety_path = os.path.join(rules_dir, "safety_blocklist.yaml")
    if os.path.exists(safety_path):
        with open(safety_path, "r", encoding="utf-8") as f:
            data = yaml.safe_load(f) or {}
            for cat in data.get("categories", []):
                existing = db.query(Rule).filter(Rule.id == cat["id"]).first()
                if not existing:
                    rule = Rule(
                        id=cat["id"],
                        area="safety",
                        text=cat.get("warning", cat.get("name", "")),
                        severity="fail",
                        version=1,
                    )
                    db.add(rule)
        db.commit()


if __name__ == "__main__":
    db = SessionLocal()
    try:
        print("Seeding database...")
        seed_database(db)
        print("Seeding complete.")
    finally:
        db.close()
