import toast from "react-hot-toast";

export function reportFirestoreError(context: string, err: unknown, message = "Could not load data. Please try again."): void {
  console.error(`Firestore error [${context}]:`, err);
  toast.error(message);
}
