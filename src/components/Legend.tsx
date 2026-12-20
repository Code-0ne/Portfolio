export function Legend() {
  return (
    <div className="legend">
      {[
        "Profile",
        "Skills",
        "Projects",
        "Experience & education",
        "Contact",
      ].map((label, i) => (
        <span key={label} className={"l" + i}>
          <i />
          {label}
        </span>
      ))}
    </div>
  );
}
