import { Button } from "../components/ui/button.jsx";
import GroupCard from "../components/common/GroupCard.jsx";
import GroupEmptyState from "../components/groups/GroupEmptyState.jsx";
import PageIntro from "../components/common/PageIntro.jsx";

export default function GroupsPage({ groups, search, setSearch, onOpen, onCreate }) {
  return (
    <>
      <PageIntro
        eyebrow="YOUR SPACES"
        title="Groups"
        description="A place for every trip, home, and dinner plan."
        action={<Button onClick={onCreate}>＋ New group</Button>}
      />
      <div className="search-wrap">
        <span>⌕</span>
        <input
          aria-label="Search groups"
          placeholder="Search groups…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      {groups.length ? (
        <div className="group-grid all-groups">
          {groups.map((group) => (
            <GroupCard key={group._id} group={group} onClick={() => onOpen(group._id)} />
          ))}
        </div>
      ) : (
        <GroupEmptyState onCreate={onCreate} />
      )}
    </>
  );
}
