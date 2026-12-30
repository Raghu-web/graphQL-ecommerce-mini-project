import json
import subprocess
import os

region = "us-east-1"
prefix = "/graphql-ecommerce/prod/"

keys = [
    "DB_HOST",
    "DB_PORT",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME",
    "PORT"
]

names = [prefix + key for key in keys]

result = subprocess.run(
    [
        "aws", "ssm", "get-parameters",
        "--names", *names,
        "--with-decryption",
        "--region", region,
        "--output", "json"
    ],
    capture_output=True,
    text=True,
    check=True
)

data = json.loads(result.stdout)

if data.get("InvalidParameters"):
    raise RuntimeError("Some SSM parameters are missing.")

parameters = {
    item["Name"].split("/")[-1]: item["Value"]
    for item in data["Parameters"]
}

missing = set(keys) - set(parameters)
if missing:
    raise RuntimeError(f"Missing parameters: {missing}")

def quote_env(value):
    return "'" + value.replace("\\", "\\\\").replace("'", "\\'") + "'"

env_content = "\n".join(
    f"{key}={quote_env(parameters[key])}"
    for key in keys
) + "\n"

env_path = "/root/graphQL-ecommerce-mini-project/backend/.env"

with open(env_path, "w") as file:
    file.write(env_content)

os.chmod(env_path, 0o600)

print("Successfully generated backend/.env from AWS SSM.")
print("File permissions: 600")
print("Retrieved parameters:", ", ".join(keys))
