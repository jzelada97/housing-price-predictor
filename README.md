# Housing Price Predictor — Madrid

Predicts housing sale prices in Madrid using XGBoost with hyperparameter optimization via Optuna. Full MLOps pipeline with data ingestion, model versioning, drift detection, and deployment on Render.

**Model performance:** R² = 0.949 | RMSE = €72,729 (on ~94K listings from Idealista)

**Live demo:** [housing-price-predictor-1-ui2l.onrender.com](https://housing-price-predictor-1-ui2l.onrender.com/)

---

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  Frontend   │────▶│  FastAPI      │────▶│  XGBoost    │
│  HTML/CSS   │◀────│  REST API     │◀────│  Pipeline   │
└─────────────┘     └──────────────┘     └─────────────┘
                           │                     │
                    ┌──────┴──────┐       ┌──────┴──────┐
                    │   MLflow    │       │   Optuna    │
                    │  Tracking   │       │  HPO Tuning │
                    └─────────────┘       └─────────────┘
```

---

## Features

- **Prediction API** — POST property features, get estimated price
- **Hyperparameter optimization** — Optuna with TPE sampler, 5-fold CV
- **Spatial target encoding** — Price/m² by geographic grid zone (20x20 bins)
- **Auto model swap** — New model only replaces current if R² improves
- **Data drift detection** — Evidently AI weekly reports with Slack alerts
- **Retraining endpoint** — Upload new data and retrain via API
- **MLflow tracking** — Full experiment logging (params, metrics, artifacts)
- **Docker + CI/CD** — GitHub Actions pipeline, deployed on Render

---

## Tech Stack

| Layer | Tools |
|-------|-------|
| Model | XGBoost, Optuna, scikit-learn |
| Tracking | MLflow |
| Monitoring | Evidently AI |
| API | FastAPI, Pydantic |
| Infra | Docker, GitHub Actions, Render |
| Data | Pandas, NumPy, Parquet |

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/predict` | Predict price for a property |
| GET | `/api/v1/training-history` | List MLflow training runs |
| POST | `/api/v1/datasets/upload` | Upload new dataset (.csv/.csv.gz) |
| POST | `/api/v1/retrain-with-dataset` | Trigger retraining in background |
| GET | `/health` | Health check |

---

## Quick Start

```bash
# Clone and install
git clone https://github.com/jzelada97/housing-price-predictor.git
cd housing-price-predictor
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# Train model
python -m src.ml.pipeline

# Run API
uvicorn src.api.main:app --reload
```

Or with Docker:

```bash
docker compose up --build
# Backend: http://localhost:8000
# Frontend: http://localhost:80
```

---

## Model Details

**Algorithm:** XGBoost Regressor (log-transformed target)

**Feature engineering:**
- Spatial target encoding: median price/m² per geographic grid zone
- Amenity count aggregation
- Distance features: city center, metro, Paseo de la Castellana

**Optimization:** Optuna TPE sampler, 5-fold cross-validation, 10-30 trials

**Key hyperparameters (best run):**
- `n_estimators`: 311, `max_depth`: 10, `learning_rate`: 0.14
- `subsample`: 0.98, `colsample_bytree`: 0.96

---

## Project Structure

```
├── src/
│   ├── api/          # FastAPI app, routes, schemas
│   ├── data/         # Ingestion and validation
│   ├── db/           # DB models
│   └── ml/           # Training pipeline, feature engineering
├── scripts/          # Data drift detection
├── notebooks/        # EDA
├── models/           # Serialized model + metrics
├── data/             # Raw and processed datasets
├── tests/            # Pytest unit tests
├── docker-compose.yml
├── render.yaml
└── .github/workflows/deploy.yml
```
