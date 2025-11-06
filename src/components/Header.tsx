interface HeaderProps {
  currentSection: string;
}

export function Header({ currentSection }: HeaderProps) {
  const getSectionTitle = (section: string) => {
    switch (section) {
      case "dashboard":
        return "Dashboard";
      case "students":
        return "Students";
      case "courses":
        return "Courses";
      case "attendance":
        return "Attendance";
      case "exams":
        return "Exams";
      case "fees":
        return "Fees";
      case "reports":
        return "Reports";
      case "settings":
        return "Settings";
      default:
        return "Dashboard";
    }
  };

  return (
    <header className="bg-slate-700 text-white px-6 py-4">
      <div className="flex justify-between items-center">
        <h1 className="text-lg font-medium">Student Management System</h1>
        <h2 className="text-lg">{getSectionTitle(currentSection)}</h2>
      </div>
    </header>
  );
}