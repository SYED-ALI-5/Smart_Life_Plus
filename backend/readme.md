python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env

export FLASK_APP=run.py
sudo -u postgres createdb database_name
flask db init
flask db migrate -m "Create initial relational models"
flask db upgrade
flask run