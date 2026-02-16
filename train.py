from ultralytics import YOLO
import argparse
import os

def train_model(data_yaml, epochs=50, img_size=640, batch_size=16, model_path="backend/trained.pt"):
    """
    Fine-tunes the YOLO model.
    
    Args:
        data_yaml (str): Path to the data.yaml file containing dataset configuration.
        epochs (int): Number of training epochs.
        img_size (int): Image size for training.
        batch_size (int): Batch size.
        model_path (str): Path to the pre-trained model to start from.
    """
    
    print(f"Loading model from {model_path}...")
    if not os.path.exists(model_path):
        print(f"Error: Model file not found at {model_path}")
        return

    model = YOLO(model_path)
    
    print(f"Starting training on {data_yaml} for {epochs} epochs...")
    results = model.train(
        data=data_yaml,
        epochs=epochs,
        imgsz=img_size,
        batch=batch_size,
        plots=True,
        save=True,
        project="training_results",
        name="fine_tuning"
    )
    
    print("Training complete.")
    print(f"Best model saved at: {results.save_dir}/weights/best.pt")
    print("You can evaluate the results in the 'training_results' directory.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Fine-tune the YOLO model.")
    parser.add_argument("--data", type=str, required=True, help="Path to data.yaml file")
    parser.add_argument("--epochs", type=int, default=50, help="Number of epochs")
    parser.add_argument("--batch", type=int, default=16, help="Batch size")
    parser.add_argument("--img", type=int, default=640, help="Image size")
    parser.add_argument("--model", type=str, default="backend/trained.pt", help="Path to base model")
    
    args = parser.parse_args()
    
    train_model(args.data, args.epochs, args.img, args.batch, args.model)
