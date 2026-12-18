# Setup and Test Steps

- Deploy backend 
```
kubectl apply -f kubernetes/backend-deployment.yaml
kubectl apply -f kubernetes/backend-service.yaml
```

- Check deployment 
```
kubectl get deployments -n demo-app
```

- Check pod
```
kubectl get pods -n demo-app -l app=inventory-backend
```

- Check logs 
```
kubectl logs -n demo-app \
  deployment/inventory-backend
```

- Test the backend inside the cluster 
```
kubectl port-forward \
  -n demo-app \
  service/inventory-backend 8000:8000
```

- From another terminal run the following
```
curl http://localhost:8000/health
curl http://localhost:8000/db-health
```

