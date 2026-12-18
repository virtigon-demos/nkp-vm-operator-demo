## Testing Steps 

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

## Build Steps

- Build Image
```
docker build \
  -t ghcr.io/virtigon-demos/nkp-vm-operator-backend:0.1.0 \
  ./backend
```

- Check image was created 
```
docker images | grep nkp-vm-operator-backend
```

- Test container locally
```
docker run -d \
  --name inventory-backend \
  -p 8000:8000 \
  ghcr.io/virtigon-demos/nkp-vm-operator-backend:0.1.0
```

- Check logs
```
docker logs inventory-backend
```

- Test the API 
```
curl http://localhost:8000/health
curl http://localhost:8000/
```

- Once finished remove the container 
```
docker rm -f inventory-backend
```

## Connect to GitHub 

- Set your GitHub username:
```
export GH_USERNAME="YOUR_GITHUB_USERNAME"
```

- Enter GitHub PAT Token 
```
read -s "GH_TOKEN?Enter your GitHub PAT: "
echo
```

- Log in to GitHub
```
printf '%s' "$GH_TOKEN" | docker login ghcr.io \
  -u "$GH_USERNAME" \
  --password-stdin
```


## Build Image for K8s Cluster 

- From the project root folder 
```
docker build \
  --platform linux/amd64 \
  -t ghcr.io/virtigon-demos/nkp-vm-operator-backend:0.1.0 \
  ./backend
```

- Check image 
```
docker image inspect \
  ghcr.io/virtigon-demos/nkp-vm-operator-backend:0.1.0 \
  --format '{{.Os}}/{{.Architecture}}'

# expected output 
linux/amd64
```

- Push to GHCR 
```
docker push \
  ghcr.io/virtigon-demos/nkp-vm-operator-backend:0.1.0
```

