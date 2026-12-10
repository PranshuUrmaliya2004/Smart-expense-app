import { Button } from "../ui/button.jsx";

export default function GroupEmptyState({ onCreate }) {
  return (
    <div className="empty-panel">
      <div className="empty-illustration">◫</div>
      <h3>No groups found</h3>
      <p>Create a group to start tracking shared expenses.</p>
      <Button onClick={onCreate}>Create a group</Button>
    </div>
  );
}
