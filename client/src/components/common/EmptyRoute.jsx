import { Grid2X2 } from "lucide-react";
import { Button } from "../ui/button.jsx";

export default function EmptyRoute({ onHome }) {
  return (
    <div className="empty-panel">
      <div className="empty-illustration">
        <Grid2X2 size={22} />
      </div>
      <h3>Page not found</h3>
      <p>This page isn’t part of your workspace.</p>
      <Button onClick={onHome}>Back to dashboard</Button>
    </div>
  );
}
