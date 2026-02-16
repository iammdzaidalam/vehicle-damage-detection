import requests
import sys

# Image to test with
IMAGE_PATH = "test_images/0001.png"
API_URL = "http://127.0.0.1:8000/predict"

try:
    print(f"Sending request to {API_URL} with {IMAGE_PATH}...")
    with open(IMAGE_PATH, "rb") as f:
        # Explicitly set filename and content_type to ensure server receives it
        files = {"file": (IMAGE_PATH, f, "image/png")}
        response = requests.post(API_URL, files=files)
    
    with open("test_result.txt", "w") as log:
        if response.status_code == 200:
            print("Success!")
            log.write(f"Success: {response.json()}")
        else:
            print(f"Failed with status {response.status_code}")
            log.write(f"Failed: {response.status_code} - {response.text}")
        
except FileNotFoundError:
    print(f"Test image not found at {IMAGE_PATH}")
    with open("test_result.txt", "w") as log: log.write("Error: Image not found")
except requests.exceptions.ConnectionError:
    print("Could not connect to server. Is it running?")
    with open("test_result.txt", "w") as log: log.write("Error: Connection Failed")
except Exception as e:
    print(f"An error occurred: {e}")
    with open("test_result.txt", "w") as log: log.write(f"Error: {e}")
