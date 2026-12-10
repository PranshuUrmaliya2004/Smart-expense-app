import { ArrowLeftRight } from "lucide-react";
import { money, shortDate } from "../../api.js";

export default function SettlementPreview({ settlement, onClick }) {
  return (
    <button className="settlement-preview" onClick={onClick}>
      <span className="pending-mark">
        <ArrowLeftRight size={15} />
      </span>
      <span>
        <strong>
          {settlement.fromMember?.name} <small>pays</small> {settlement.toMember?.name}
        </strong>
        <em>
          {settlement.group.name} · {shortDate(settlement.date)}
        </em>
      </span>
      <b>{money(settlement.amount, settlement.group.currency)}</b>
    </button>
  );
}
