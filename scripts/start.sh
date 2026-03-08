
#!/bin/bash

echo "🧸 Starte Kinderkassa..."

if [ ! -d "venv" ]; then
  echo "Erstelle Python Virtual Environment"
  python3 -m venv venv
fi

source venv/bin/activate

echo "Installiere Requirements"
pip install -r requirements.txt

echo "Starte Server..."
python -m backend.app
