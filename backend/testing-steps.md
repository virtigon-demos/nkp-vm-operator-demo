# Testing Steps 

The following steps allow you to test the app locally on your computer. 

- Setup steps 
```
cd backend

python3 -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt
```

- Start FastAPI 
```
uvicorn app:app --reload
```

- Browse to the following 
  - http://127.0.0.1:8000
  - http://localhost:8000/health
  - http://localhost:8000/docs

- Can also curl to the URLs
```
curl http://localhost:8000
curl http://localhost:8000/health
```


