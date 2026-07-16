🏡 Proyecto 4 – Grupo 2
Predicción de precios de alquiler utilizando XGBoost, Optuna y despliegue web
🎯 Objetivo del proyecto
El objetivo de este proyecto es desarrollar un sistema completo de predicción de precios de alquiler en España utilizando el dataset Idealista18, enriquecido con scraping propio, un pipeline de ingesta validado, un modelo optimizado con XGBoost + Optuna, una API REST con FastAPI, una interfaz web en HTML/CSS, y un despliegue final en Render.

📦 Dataset utilizado
Idealista18
Dataset original proporcionado por el Bootcamp

Contiene información de viviendas en alquiler

Incluye variables como precio, superficie, ubicación, características del inmueble, etc.

Scraping adicional
Se realizó scraping propio para obtener datos de alquiler de habitaciones

Se enriqueció el dataset con nuevas variables

Se aplicó limpieza, validación y filtrado de outliers

🛠️ Tecnologías utilizadas
Backend y modelado
Python

Pandas, NumPy

Matplotlib, Seaborn

XGBoost

Optuna

FastAPI

Pytest (12 tests unitarios)

Frontend
HTML

CSS

Infraestructura
Docker (Dockerfile + docker-compose)

CI/CD con GitHub Actions

Render (despliegue final)

Control de versiones
Git

GitHub (issues, ramas, PRs)

🧩 Trabajo realizado por el equipo
📊 Análisis y preparación de datos
Exploración inicial del dataset Idealista18

Análisis de columnas y tipos de datos

Limpieza de datos:

Filtrado de precios inválidos

Eliminación de outliers

Scraping propio para alquiler de habitaciones

Enriquecimiento del dataset

Desarrollo del módulo de ingesta (ingestion.py)

Validación de esquema e integración con el pipeline

🧱 Backend y API
Desarrollo de API REST con FastAPI

Endpoints: /predict, /training-history, /upload, /retrain

Implementación de 12 tests unitarios con Pytest

Integración del módulo de ingesta con el pipeline

🐳 Infraestructura
Configuración de Docker y docker-compose

Configuración de CI/CD con GitHub Actions

Despliegue en Render

🎨 Frontend
Desarrollo de interfaz web en HTML y CSS

Integración con la API

Preparación de la demo para la defensa

📌 Gestión del proyecto
Generación y asignación de issues

Revisión de PRs

Coordinación entre roles

Documentación final del proyecto

🌐 Interfaz web del proyecto
El proyecto cuenta con una interfaz web desarrollada en HTML y CSS, desplegada en Render:

🔗 https://p7-proy4-g2.onrender.com/

🖥️ Cómo ejecutar el proyecto en local
Clonar el repositorio:

bash
git clone https://github.com/Bootcamp-IA-MAD-P7/P7_Proy4_G2.git
Entrar en la carpeta:

bash
cd P7_Proy4_G2
Crear entorno virtual (opcional):

bash
python -m venv venv
Activarlo:

Windows:

bash
venv\Scripts\activate
Mac/Linux:

bash
source venv/bin/activate
Instalar dependencias:

bash
pip install -r requirements.txt
Ejecutar la API:

bash
uvicorn src.api:app --reload
Abrir la interfaz web:

Código
http://localhost:8000
🧰 Comandos utilizados
bash
git clone https://github.com/Bootcamp-IA-MAD-P7/P7_Proy4_G2.git
git checkout sprint1-setup
git pull
git checkout -b sprint1-readme-final
git add .
git commit -m "REI-009: Documentación final del README"
git push origin sprint1-readme-final
🔀 Cómo crear un Pull Request
Asegúrate de estar en tu rama:

bash
git checkout sprint1-readme-final
Sube tus cambios:

bash
git push origin sprint1-readme-final
En GitHub → Pull Requests → New Pull Request

Base: sprint1-setup

Compare: sprint1-readme-final

Título profesional:
REI-009: Documentación final del README

Crear PR
git 
