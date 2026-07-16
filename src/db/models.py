import os
from datetime import datetime

from sqlalchemy import create_engine, Column, Integer, Float, String, DateTime, JSON
from sqlalchemy.orm import declarative_base, sessionmaker

Base = declarative_base()


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    input_json = Column(JSON, nullable=False)
    predicted_price = Column(Float, nullable=False)
    actual_price = Column(Float, nullable=True)
    zona_reconocida = Column(String(5), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<Prediction id={self.id} predicted_price={self.predicted_price}>"


def get_database_url() -> str:
    """
    Construye la URL de conexion desde variables de entorno, con un default
    que apunta al contenedor Docker local levantado para desarrollo.
    En produccion (VPS), estas variables se sobreescriben via .env (REI-035).
    """
    user = os.environ.get("DB_USER", "user")
    password = os.environ.get("DB_PASSWORD", "pass")
    host = os.environ.get("DB_HOST", "localhost")
    port = os.environ.get("DB_PORT", "5432")
    dbname = os.environ.get("DB_NAME", "habitaciones")
    return f"postgresql://{user}:{password}@{host}:{port}/{dbname}"


def get_engine(database_url: str | None = None):
    url = database_url or get_database_url()
    return create_engine(url)


def init_db(engine) -> None:
    Base.metadata.create_all(engine)


def get_session(engine):
    SessionLocal = sessionmaker(bind=engine)
    return SessionLocal()


def guardar_prediccion(session, input_dict: dict, predicted_price: float, zona_reconocida: bool) -> Prediction:
    registro = Prediction(
        input_json=input_dict,
        predicted_price=predicted_price,
        zona_reconocida="true" if zona_reconocida else "false",
    )
    session.add(registro)
    session.commit()
    session.refresh(registro)
    return registro
