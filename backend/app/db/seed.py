from sqlalchemy.orm import Session
from app.models.user import Role, User
from app.core.security import hash_password


def seed_db(db: Session):
    """Seed roles and a default admin user if they don't exist."""

    # Seed roles
    for role_name in ["admin", "user"]:
        if not db.query(Role).filter(Role.name == role_name).first():
            db.add(Role(name=role_name))
    db.commit()

    # Seed default admin
    admin_email = "admin@example.com"
    if not db.query(User).filter(User.email == admin_email).first():
        admin_role = db.query(Role).filter(Role.name == "admin").first()
        db.add(
            User(
                name="Admin",
                email=admin_email,
                hashed_password=hash_password("admin123"),
                role_id=admin_role.id,
            )
        )
        db.commit()
        print("✅ Default admin created: admin@example.com / admin123")

    # Seed a test user
    user_email = "user@example.com"
    if not db.query(User).filter(User.email == user_email).first():
        user_role = db.query(Role).filter(Role.name == "user").first()
        db.add(
            User(
                name="Test User",
                email=user_email,
                hashed_password=hash_password("user123"),
                role_id=user_role.id,
            )
        )
        db.commit()
        print("✅ Default user created: user@example.com / user123")
