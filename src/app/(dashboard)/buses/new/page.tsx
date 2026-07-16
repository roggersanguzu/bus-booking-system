import { EntityCreateForm } from "@/components/dashboard/EntityCreateForm";
export default function Page() {
  return (
    <>
      <div className="dash-page-head">
        <div>
          <span>FLEET MANAGEMENT</span>
          <h1>Add coach</h1>
          <p>
            Register a new 60-seat coach and its operating
            specifications.
          </p>
        </div>
      </div>
      <EntityCreateForm kind="bus" />
    </>
  );
}
