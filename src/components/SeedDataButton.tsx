import React, { useState } from "react";
import { signUp, createCourse, addGrade, markAttendance, addFee, signIn } from "../utils/api";
import { Database, Loader2 } from "lucide-react";

export function SeedDataButton(): JSX.Element {
  const [isSeeding, setIsSeeding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [createdAccounts, setCreatedAccounts] = useState<string[]>([]);
  const [existingAccounts, setExistingAccounts] = useState<string[]>([]);

  async function seedSampleData() {
    setIsSeeding(true);
    setMessage(null);
    setError(null);
    setCreatedAccounts([]);
    setExistingAccounts([]);

    try {
      setMessage("Creating sample users...");
      
      const createdUsers: string[] = [];
      const existingUsers: string[] = [];
      let teacherData: any = null;
      let student1Data: any = null;
      let student2Data: any = null;
      let parentData: any = null;

      // Create sample teacher (or skip if exists)
      try {
        teacherData = await signUp(
          "teacher@university.edu",
          "password123",
          "teacher",
          {
            name: "Dr. Sarah Johnson",
            department: "Computer Science",
            employeeId: "EMP001"
          }
        );
        createdUsers.push("teacher@university.edu");
      } catch (err: any) {
        if (err.message.includes("already been registered")) {
          existingUsers.push("teacher@university.edu");
          // Try to sign in to get user ID for later use
          try {
            teacherData = await signIn("teacher@university.edu", "password123");
          } catch (e) {
            console.log("Could not sign in to existing teacher account");
          }
        } else {
          throw err;
        }
      }

      // Create sample student 1 (or skip if exists)
      try {
        student1Data = await signUp(
          "student1@university.edu",
          "password123",
          "student",
          {
            name: "Alex Martinez",
            enrollmentNumber: "2024CS001",
            course: "Computer Science",
            semester: "3rd Semester"
          }
        );
        createdUsers.push("student1@university.edu");
      } catch (err: any) {
        if (err.message.includes("already been registered")) {
          existingUsers.push("student1@university.edu");
          try {
            student1Data = await signIn("student1@university.edu", "password123");
          } catch (e) {
            console.log("Could not sign in to existing student1 account");
          }
        } else {
          throw err;
        }
      }

      // Create sample student 2 (or skip if exists)
      try {
        student2Data = await signUp(
          "student2@university.edu",
          "password123",
          "student",
          {
            name: "Emma Thompson",
            enrollmentNumber: "2024CS002",
            course: "Computer Science",
            semester: "3rd Semester"
          }
        );
        createdUsers.push("student2@university.edu");
      } catch (err: any) {
        if (err.message.includes("already been registered")) {
          existingUsers.push("student2@university.edu");
          try {
            student2Data = await signIn("student2@university.edu", "password123");
          } catch (e) {
            console.log("Could not sign in to existing student2 account");
          }
        } else {
          throw err;
        }
      }

      // Create sample parent (or skip if exists)
      try {
        parentData = await signUp(
          "parent@university.edu",
          "password123",
          "parent",
          {
            name: "Robert Martinez",
            phone: "+1-555-0123",
            childIds: student1Data ? [student1Data.userId] : []
          }
        );
        createdUsers.push("parent@university.edu");
      } catch (err: any) {
        if (err.message.includes("already been registered")) {
          existingUsers.push("parent@university.edu");
          try {
            parentData = await signIn("parent@university.edu", "password123");
          } catch (e) {
            console.log("Could not sign in to existing parent account");
          }
        } else {
          throw err;
        }
      }

      setMessage("Creating sample courses...");

      // Create sample courses
      await createCourse({
        name: "Data Structures and Algorithms",
        code: "CS201",
        department: "Computer Science",
        credits: 4,
        instructor: "Dr. Sarah Johnson",
        semester: "Spring 2024",
        capacity: 50,
        enrolled: 2,
        schedule: "Mon, Wed, Fri 10:00 AM - 11:30 AM"
      });

      await createCourse({
        name: "Database Management Systems",
        code: "CS301",
        department: "Computer Science",
        credits: 3,
        instructor: "Dr. Sarah Johnson",
        semester: "Spring 2024",
        capacity: 45,
        enrolled: 2,
        schedule: "Tue, Thu 2:00 PM - 3:30 PM"
      });

      await createCourse({
        name: "Web Development",
        code: "CS202",
        department: "Computer Science",
        credits: 3,
        instructor: "Prof. Michael Chen",
        semester: "Spring 2024",
        capacity: 40,
        enrolled: 1,
        schedule: "Mon, Wed 1:00 PM - 2:30 PM"
      });

      setMessage("Adding sample grades...");

      // Add sample grades for student1 (only if we have their ID)
      if (student1Data?.userId) {
        await addGrade({
          studentId: student1Data.userId,
        courseName: "Data Structures and Algorithms",
        assignmentName: "Midterm Exam",
        score: 85,
        maxScore: 100,
        grade: "A",
        type: "exam"
      });

        await addGrade({
          studentId: student1Data.userId,
          courseName: "Database Management Systems",
          assignmentName: "Assignment 1",
          score: 92,
          maxScore: 100,
          grade: "A+",
          type: "assignment"
        });

        await addGrade({
          studentId: student1Data.userId,
          courseName: "Web Development",
          assignmentName: "Project Demo",
          score: 88,
          maxScore: 100,
          grade: "A",
          type: "assignment"
        });
      }

      // Add sample grades for student2 (only if we have their ID)
      if (student2Data?.userId) {
        await addGrade({
          studentId: student2Data.userId,
        courseName: "Data Structures and Algorithms",
        assignmentName: "Midterm Exam",
        score: 78,
        maxScore: 100,
          grade: "B+",
          type: "exam"
        });
      }

      setMessage("Marking sample attendance...");

      // Add sample attendance records
      const today = new Date();
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        if (student1Data?.userId) {
          await markAttendance({
            studentId: student1Data.userId,
            courseName: "Data Structures and Algorithms",
            status: i === 2 ? "absent" : "present",
            date: dateStr
          });
        }

        if (student2Data?.userId) {
          await markAttendance({
            studentId: student2Data.userId,
            courseName: "Data Structures and Algorithms",
            status: "present",
            date: dateStr
          });
        }
      }

      setMessage("Adding sample fee records...");

      // Add sample fees
      if (student1Data?.userId) {
        await addFee({
          studentId: student1Data.userId,
          amount: 5000,
          description: "Tuition Fee - Spring 2024",
          dueDate: "2024-04-01",
          status: "paid"
        });

        await addFee({
          studentId: student1Data.userId,
          amount: 500,
          description: "Library Fee",
          dueDate: "2024-04-15",
          status: "pending"
        });
      }

      if (student2Data?.userId) {
        await addFee({
          studentId: student2Data.userId,
          amount: 5000,
          description: "Tuition Fee - Spring 2024",
          dueDate: "2024-04-01",
          status: "pending"
        });
      }

      // Store created and existing users for display
      setCreatedAccounts(createdUsers);
      setExistingAccounts(existingUsers);

      // Build success message
      let successMsg = "✅ Sample data setup complete!";
      
      if (createdUsers.length > 0) {
        successMsg += ` Created ${createdUsers.length} new account(s).`;
      }
      
      if (existingUsers.length > 0) {
        if (createdUsers.length > 0) {
          successMsg += ` ${existingUsers.length} account(s) already existed.`;
        } else {
          successMsg += ` All ${existingUsers.length} accounts already existed.`;
        }
      }
      
      successMsg += " Courses, grades, attendance, and fees have been populated.";

      setMessage(successMsg);
      
    } catch (err: any) {
      console.error("Error seeding data:", err);
      setError(err.message || "Failed to seed sample data");
    } finally {
      setIsSeeding(false);
    }
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
      <div className="flex items-start gap-3">
        <Database className="w-5 h-5 text-blue-400 flex-shrink-0 mt-1" />
        <div className="flex-1">
          <h3 className="text-white mb-2">Seed Sample Data</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Quickly populate the database with sample students, courses, grades, and attendance records for testing.
          </p>
          
          {message && (
            <div className={`mb-3 p-3 rounded-md text-sm ${
              message.startsWith('✅') 
                ? 'bg-green-900/20 border border-green-700/30 text-green-400' 
                : 'bg-blue-900/20 border border-blue-700/30 text-blue-400'
            }`}>
              <div className="whitespace-pre-line">{message}</div>
            </div>
          )}

          {error && (
            <div className="mb-3 p-3 rounded-md text-sm bg-destructive/10 border border-destructive/20 text-destructive-foreground">
              {error}
            </div>
          )}

          <button
            onClick={seedSampleData}
            disabled={isSeeding}
            className="w-full bg-blue-600 text-white rounded-md py-2 font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSeeding ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Seeding Data...
              </>
            ) : (
              'Seed Sample Data'
            )}
          </button>

          {message?.startsWith('✅') && (
            <div className="mt-4 space-y-3">
              {createdAccounts.length > 0 && (
                <div className="bg-green-900/20 rounded-lg p-3 border border-green-700/30">
                  <p className="text-xs text-green-400 mb-2">✓ Newly Created Accounts:</p>
                  <div className="text-xs space-y-1 text-white font-mono">
                    {createdAccounts.map(email => (
                      <div key={email}>• {email} (password123)</div>
                    ))}
                  </div>
                </div>
              )}
              
              {existingAccounts.length > 0 && (
                <div className="bg-blue-900/20 rounded-lg p-3 border border-blue-700/30">
                  <p className="text-xs text-blue-400 mb-2">ℹ Already Existing Accounts:</p>
                  <div className="text-xs space-y-1 text-white font-mono">
                    {existingAccounts.map(email => (
                      <div key={email}>• {email} (password123)</div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="bg-gray-900 rounded-lg p-3">
                <p className="text-xs text-gray-400">
                  💡 You can now sign in with any of these test accounts using password: <span className="text-blue-400 font-mono">password123</span>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
