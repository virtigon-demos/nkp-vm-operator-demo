# Test PostgreSQL Connectivity from K8s 

The following steps test the K8s cluster can connect to the Postgres database. 

- Create secret for DB user 
```
kubectl create secret generic postgres-app-credentials \
  -n demo-app \
  --from-literal=DB_USER=app_user \
  --from-literal=DB_PASSWORD='P4ssw0rd123' \
  --from-literal=DB_NAME=appdb
```

- Create temp pod to check connectivity 
```
kubectl run postgres-client \
  -n demo-app \
  --image=postgres:16 \
  --restart=Never \
  --env="PGPASSWORD=P4ssw0rd123" \
  --command -- \
  psql -h postgres-db.demo-app.svc.cluster.local \
       -p 5432 \
       -U app_user \
       -d appdb \
       -c "SELECT current_user, current_database();"
```

- Check connectivity
```
kubectl apply -f postgres-client.yaml

kubectl logs -n demo-app postgres-client

# Example output 
 current_user | current_database
--------------+-----------------
 app_user     | appdb
(1 row)
```
