"use client"

import type React from "react"

import { useState, useEffect, useMemo } from "react"
import { Building2, Users, TrendingUp, Download, LogOut, Plus, FileText, BarChart3, Upload, Search } from "lucide-react"
// NOTE: Assuming these components are available in your setup
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
// NOTE: Assuming getUser and logout are defined in this external utility
import { logout, getUser } from "@/lib/auth" 
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
// ⚠️ NEW: Import jspdf for client-side PDF generation
import { jsPDF } from "jspdf" 


// ===============================================
// START: Interfaces & Utility Types
// ===============================================

interface StudentData {
  id: string
  name: string
  email: string
  mood: number
  stress: number
  sleep: number
  anxiety: number
  depression: number
  date: string
}

interface InstitutionInfo {
  name: string
  id: string
  totalStudents: number
}

// ===============================================
// START: StudentDataForm Component (Unchanged)
// ===============================================

function StudentDataForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (data: Omit<StudentData, "id" | "date">) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mood: 5,
    stress: 5,
    sleep: 7,
    anxiety: 5,
    depression: 3,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
    setFormData({
      name: "",
      email: "",
      mood: 5,
      stress: 5,
      sleep: 7,
      anxiety: 5,
      depression: 3,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Student Name</label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Enter student name"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="Enter student email"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Mood (1-10)</label>
          <Input
            type="number"
            min="1"
            max="10"
            value={formData.mood}
            onChange={(e) => setFormData((prev) => ({ ...prev, mood: Number(e.target.value) }))}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Stress (1-10)</label>
          <Input
            type="number"
            min="1"
            max="10"
            value={formData.stress}
            onChange={(e) => setFormData((prev) => ({ ...prev, stress: Number(e.target.value) }))}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Sleep (hours)</label>
          <Input
            type="number"
            min="0"
            max="24"
            step="0.1"
            value={formData.sleep}
            onChange={(e) => setFormData((prev) => ({ ...prev, sleep: Number(e.target.value) }))}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Anxiety (1-10)</label>
          <Input
            type="number"
            min="1"
            max="10"
            value={formData.anxiety}
            onChange={(e) => setFormData((prev) => ({ ...prev, anxiety: Number(e.target.value) }))}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Depression (1-10)</label>
          <Input
            type="number"
            min="1"
            max="10"
            value={formData.depression}
            onChange={(e) => setFormData((prev) => ({ ...prev, depression: Number(e.target.value) }))}
          />
        </div>
      </div>

      <div className="flex gap-4">
        <Button type="submit">Add Student Data</Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
// ===============================================
// END: StudentDataForm Component
// ===============================================

// Simplified BulkDataForm
const BulkDataForm = ({ onSubmit, onCancel }: { onSubmit: (data: any[]) => void, onCancel: () => void }) => {
  const handleMockSubmit = () => {
    // Mock bulk data for submission
    const mockData = [
      { name: "Tim Cook", email: "tim@uni.edu", mood: 5, stress: 7, sleep: 6.8, anxiety: 6, depression: 4 },
      { name: "Alice Wonderland", email: "alice@uni.edu", mood: 9, stress: 2, sleep: 9.0, anxiety: 1, depression: 1 },
    ]
    onSubmit(mockData)
  }
  return (
    <Card className="p-6 bg-white">
      <h3 className="text-lg font-semibold mb-4">Bulk Import Data (Mock)</h3>
      <p className="text-sm opacity-70 mb-4">Click below to simulate importing a new batch of data.</p>
      <div className="flex gap-4">
        <Button onClick={handleMockSubmit}>Simulate Import</Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
      </div>
    </Card>
  )
}


// ===============================================
// START: Download/Export Functions
// ===============================================

/**
 * Generates a CSV file from the student data and triggers a browser download.
 * @param data The array of StudentData to export.
 */
const generateCSVExport = (data: StudentData[]) => {
  if (data.length === 0) {
    alert("No data to export.")
    return
  }
  
  const headers = ["ID", "Name", "Email", "Mood (1-10)", "Stress (1-10)", "Sleep (h)", "Anxiety (1-10)", "Depression (1-10)", "Date"];
  const rows = data.map(s => [
    s.id, s.name, s.email, s.mood, s.stress, s.sleep, s.anxiety, s.depression, new Date(s.date).toLocaleDateString(),
  ]);
  
  const escapedRows = rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","));

  const csvContent = [
    headers.join(","),
    ...escapedRows
  ].join("\n");

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `synapse-student-data-export-${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  console.log("CSV Export successful.");
}


/**
 * 💡 NEW: Generates a basic PDF report using jspdf.
 * This is a simple text export and does NOT include charts.
 * For charts, you would need html2canvas or complex jspdf table/drawing logic.
 */
const generatePDFReport = (data: StudentData[], info: InstitutionInfo, averages: any) => {
  const doc = new jsPDF()
  let yPos = 10
  
  doc.setFontSize(18)
  doc.text(`${info.name} - Comprehensive Mental Health Report`, 10, yPos)
  yPos += 10

  doc.setFontSize(12)
  doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 10, yPos)
  yPos += 10
  doc.text(`Total Students Tracked: ${data.length}`, 10, yPos)
  yPos += 10
  
  // Summary Section
  doc.setFontSize(14)
  doc.text('Summary Statistics', 10, yPos)
  yPos += 7
  
  const summary = [
    `Avg Mood: ${averages.mood}/10`,
    `Avg Stress: ${averages.stress}/10`,
    `Avg Sleep: ${averages.sleep}h`,
    `Avg Anxiety: ${averages.anxiety}/10`,
    `Avg Depression: ${averages.depression}/10`,
  ];
  summary.forEach((line) => {
      doc.setFontSize(10);
      doc.text(line, 10, yPos);
      yPos += 5;
  });

  yPos += 5;

  // Detailed Data Section
  doc.setFontSize(14)
  doc.text('Detailed Student Records', 10, yPos)
  yPos += 5
  
  // Use autoTable plugin for easy table generation (NOTE: requires jspdf-autotable installation for production, 
  // but jspdf itself can sometimes handle basic tables. For simplicity here, we'll use a basic text table)
  
  const tableHeaders = [
    'Name', 'Mood', 'Stress', 'Sleep', 'Anxiety', 'Depression'
  ];
  
  // Check if autoTable function exists (it often doesn't without the separate plugin)
  const isAutoTableAvailable = typeof (doc as any).autoTable === 'function';

  if (isAutoTableAvailable) {
    (doc as any).autoTable({
        head: [tableHeaders],
        body: data.map(s => [
            s.name, 
            `${s.mood}/10`, 
            `${s.stress}/10`, 
            `${s.sleep}h`, 
            `${s.anxiety}/10`, 
            `${s.depression}/10`
        ]),
        startY: yPos + 2,
    })
  } else {
    // Basic text output if autoTable isn't available
    doc.setFontSize(8)
    doc.text(tableHeaders.join(' | '), 10, yPos + 5);
    yPos += 8;
    
    data.forEach((s) => {
        const line = [
            s.name.substring(0, 20), // Truncate name for space
            `${s.mood}/10`, 
            `${s.stress}/10`, 
            `${s.sleep}h`, 
            `${s.anxiety}/10`, 
            `${s.depression}/10`
        ];
        doc.text(line.join(' | '), 10, yPos);
        yPos += 5;
        // Check for new page before next row
        if (yPos > 280) { // Standard A4 max height is about 297, use 280 for safety
            doc.addPage();
            yPos = 10;
        }
    });
  }


  // Save the PDF file
  const fileName = `synapse-full-report-${new Date().toISOString().split("T")[0]}.pdf`
  doc.save(fileName)
  console.log(`PDF Report generation successful: ${fileName}`)
}


// Mock for Quick Report (still using CSV for simplicity)
const downloadQuickReport = (data: StudentData[]) => {
    alert("Quick report logic: exporting critical case summary as CSV.");
    // Re-use the functional CSV export for the quick report mock
    generateCSVExport(data.filter(s => s.depression >= 6 || s.stress >= 8));
}

// ===============================================
// END: Download/Export Functions
// ===============================================


export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const [institutionInfo, setInstitutionInfo] = useState<InstitutionInfo>({
    name: "Metropolis University",
    id: "MU-001",
    totalStudents: 1000,
  })
  const [studentsData, setStudentsData] = useState<StudentData[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [showBulkForm, setShowBulkForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  const user = getUser() 

  // Sample data for demonstration
  useEffect(() => {
    const sampleData: StudentData[] = [
      { id: "1", name: "John Doe", email: "john@u.edu", mood: 7, stress: 6, sleep: 7.5, anxiety: 4, depression: 3, date: new Date(Date.now() - 86400000 * 2).toISOString(), },
      { id: "2", name: "Jane Smith", email: "jane@u.edu", mood: 8, stress: 5, sleep: 8.2, anxiety: 3, depression: 2, date: new Date(Date.now() - 86400000).toISOString(), },
      { id: "3", name: "Mike Johnson", email: "mike@u.edu", mood: 6, stress: 8, sleep: 6.5, anxiety: 7, depression: 5, date: new Date().toISOString(), },
      { id: "4", name: "Anka Patel", email: "anka@u.edu", mood: 9, stress: 2, sleep: 9.0, anxiety: 1, depression: 1, date: new Date().toISOString(), },
      { id: "5", name: "Chris Lee", email: "chris@u.edu", mood: 4, stress: 9, sleep: 5.5, anxiety: 8, depression: 7, date: new Date().toISOString(), },
      { id: "6", name: "Emily Brown", email: "emily@u.edu", mood: 5, stress: 7, sleep: 6.0, anxiety: 6, depression: 6, date: new Date().toISOString(), },
    ]
    setStudentsData(sampleData)
  }, [])


  const filteredStudents = useMemo(() => {
    if (!searchTerm) {
      return studentsData
    }
    const lowerCaseSearch = searchTerm.toLowerCase()
    return studentsData.filter(
      (student) =>
        student.name.toLowerCase().includes(lowerCaseSearch) ||
        student.email.toLowerCase().includes(lowerCaseSearch)
    )
  }, [studentsData, searchTerm])


  const averages = useMemo(() => {
    const data = studentsData
    const len = data.length

    return {
      mood: len > 0 ? (data.reduce((sum, s) => sum + s.mood, 0) / len).toFixed(1) : "0",
      stress: len > 0 ? (data.reduce((sum, s) => sum + s.stress, 0) / len).toFixed(1) : "0",
      sleep: len > 0 ? (data.reduce((sum, s) => sum + s.sleep, 0) / len).toFixed(1) : "0",
      anxiety: len > 0 ? (data.reduce((sum, s) => sum + s.anxiety, 0) / len).toFixed(1) : "0",
      depression: len > 0 ? (data.reduce((sum, s) => sum + s.depression, 0) / len).toFixed(1) : "0",
    }
  }, [studentsData])


  const chartData = useMemo(() => {
    return studentsData.map((student) => ({
      name: student.name.split(" ")[0], 
      mood: student.mood,
      stress: student.stress,
      anxiety: student.anxiety,
      depression: student.depression,
    }))
  }, [studentsData])


  const handleGenerateComprehensiveReport = () => {
    // 💡 NEW: Calls the function that generates a basic PDF
    generatePDFReport(studentsData, institutionInfo, averages)
  }

  const handleGenerateQuickReport = () => {
    // Calls the quick report mock (still using CSV)
    downloadQuickReport(studentsData)
  }

  const handleExportToCSV = () => {
    generateCSVExport(studentsData)
  }

  const handleBulkImport = (bulkData: any[]) => {
    const newStudents: StudentData[] = bulkData.map((data) => ({
      ...data,
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      date: new Date().toISOString(),
    }))
    setStudentsData((prev) => [...prev, ...newStudents])
    setShowBulkForm(false)
  }

  const navItems = [
    { name: "overview", label: "Overview", icon: <BarChart3 size={18} /> },
    { name: "students", label: "Student Data", icon: <Users size={18} /> },
    { name: "analytics", label: "Analytics", icon: <TrendingUp size={18} /> },
    { name: "reports", label: "Reports", icon: <FileText size={18} /> },
  ]

  return (
    <div className="flex min-h-screen bg-gray-100 text-gray-900">
      {/* Sidebar */}
      <div className="w-64 flex flex-col justify-between p-4 bg-white border-r transition">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="h-8 w-8 text-green-500" />
            <h1 className="text-2xl font-bold text-green-500">Admin Panel</h1>
          </div>
          <p className="text-sm opacity-70 mb-8">Welcome, {user?.name || "Admin"}</p>

          <nav>
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li
                  key={item.name}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition ${
                    activeTab === item.name
                      ? "bg-green-600 text-white"
                      : "hover:bg-gray-100" 
                  }`}
                  onClick={() => setActiveTab(item.name)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        
        <div className="space-y-2">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white font-semibold shadow-md hover:bg-red-700 transition"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Dashboard Overview</h2>
              <Button onClick={handleGenerateComprehensiveReport} className="flex items-center gap-2">
                <Download size={16} />
                Download Report (PDF)
              </Button>
            </div>

            {/* Institution Info Card */}
            <Card className="p-6 bg-white">
              <h3 className="text-lg font-semibold mb-4">Institution Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Institution Name</label>
                  <Input
                    value={institutionInfo.name}
                    onChange={(e) => setInstitutionInfo((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter institution name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Institution ID</label>
                  <Input
                    value={institutionInfo.id}
                    onChange={(e) => setInstitutionInfo((prev) => ({ ...prev, id: e.target.value }))}
                    placeholder="Enter institution ID"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Total Students</label>
                  <Input
                    type="number"
                    value={institutionInfo.totalStudents}
                    onChange={(e) => setInstitutionInfo((prev) => ({ ...prev, totalStudents: Number(e.target.value) }))}
                    placeholder="Enter total students"
                  />
                </div>
              </div>
            </Card>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <Card className="p-4 bg-white">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-500">{averages.mood}</p>
                  <p className="text-sm opacity-70">Avg Mood</p>
                </div>
              </Card>
              <Card className="p-4 bg-white">
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-500">{averages.stress}</p>
                  <p className="text-sm opacity-70">Avg Stress</p>
                </div>
              </Card>
              <Card className="p-4 bg-white">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-500">{averages.sleep}h</p>
                  <p className="text-sm opacity-70">Avg Sleep</p>
                </div>
              </Card>
              <Card className="p-4 bg-white">
                <div className="text-center">
                  <p className="text-2xl font-bold text-yellow-500">{averages.anxiety}</p>
                  <p className="text-sm opacity-70">Avg Anxiety</p>
                </div>
              </Card>
              <Card className="p-4 bg-white">
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-500">{averages.depression}</p>
                  <p className="text-sm opacity-70">Avg Depression</p>
                </div>
              </Card>
            </div>

            {/* Chart */}
            <Card className="p-6 bg-white">
              <h3 className="text-lg font-semibold mb-4">Student Mental Health Overview</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ccc" /> 
                    <XAxis dataKey="name" stroke="#333" />
                    <YAxis stroke="#333" />
                    <Tooltip />
                    <Bar dataKey="mood" fill="#3b82f6" name="Mood" />
                    <Bar dataKey="stress" fill="#ef4444" name="Stress" />
                    <Bar dataKey="anxiety" fill="#f59e0b" name="Anxiety" />
                    <Bar dataKey="depression" fill="#8b5cf6" name="Depression" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "students" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Student Data Management</h2>
              <div className="flex gap-2">
                <Button onClick={() => setShowBulkForm(!showBulkForm)} className="flex items-center gap-2">
                  <Upload size={16} />
                  Bulk Import
                </Button>
                <Button onClick={() => setShowAddForm(!showAddForm)} className="flex items-center gap-2">
                  <Plus size={16} />
                  Add Individual
                </Button>
              </div>
            </div>

            {showBulkForm && (
              <BulkDataForm onSubmit={handleBulkImport} onCancel={() => setShowBulkForm(false)} />
            )}

            {showAddForm && (
              <Card className="p-6 bg-white">
                <h3 className="text-lg font-semibold mb-4">Add New Student Data</h3>
                <StudentDataForm
                  onSubmit={(data) => {
                    setStudentsData((prev) => [
                      ...prev,
                      { ...data, id: Date.now().toString(), date: new Date().toISOString() },
                    ])
                    setShowAddForm(false)
                  }}
                  onCancel={() => setShowAddForm(false)}
                />
              </Card>
            )}

            <Card className="p-6 bg-white">
              <h3 className="text-lg font-semibold mb-4">Student Records ({filteredStudents.length} of {studentsData.length} shown)</h3>
              
              {/* Search Input */}
              <div className="relative mb-4">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search students by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left p-2">Name</th>
                      <th className="text-left p-2">Email</th>
                      <th className="text-left p-2">Mood</th>
                      <th className="text-left p-2">Stress</th>
                      <th className="text-left p-2">Sleep</th>
                      <th className="text-left p-2">Anxiety</th>
                      <th className="text-left p-2">Depression</th>
                      <th className="text-left p-2">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr key={student.id} className="border-b border-gray-200">
                        <td className="p-2">{student.name}</td>
                        <td className="p-2">{student.email}</td>
                        <td className="p-2">{student.mood}/10</td>
                        <td className="p-2">{student.stress}/10</td>
                        <td className="p-2">{student.sleep}h</td>
                        <td className="p-2">{student.anxiety}/10</td>
                        <td className="p-2">{student.depression}/10</td>
                        <td className="p-2">{new Date(student.date).toLocaleDateString()}</td>
                      </tr>
                    ))}
                    {filteredStudents.length === 0 && (
                      <tr>
                        <td colSpan={8} className="text-center p-4 text-muted-foreground">
                          No students found matching "{searchTerm}".
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Analytics & Trends</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6 bg-white">
                <h3 className="text-lg font-semibold mb-4">Mood Trends</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
                      <XAxis dataKey="name" stroke="#333" />
                      <YAxis stroke="#333" />
                      <Tooltip />
                      <Line type="monotone" dataKey="mood" stroke="#3b82f6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-6 bg-white">
                <h3 className="text-lg font-semibold mb-4">Stress Levels</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
                      <XAxis dataKey="name" stroke="#333" />
                      <YAxis stroke="#333" />
                      <Tooltip />
                      <Line type="monotone" dataKey="stress" stroke="#ef4444" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === "reports" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Reports & Export</h2>

            <Card className="p-6 bg-white">
              <h3 className="text-lg font-semibold mb-4">Generate Reports</h3>
              <div className="space-y-4">
                <p className="text-sm opacity-70">
                  The **Full Report** button now generates a **basic PDF** using `jspdf`. The other buttons default to the functional CSV export.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button onClick={handleGenerateComprehensiveReport} className="flex items-center gap-2">
                    <Download size={16} />
                    Full Report (PDF)
                  </Button>
                  <Button
                    onClick={handleGenerateQuickReport}
                    variant="outline"
                    className="flex items-center gap-2 bg-transparent"
                  >
                    <FileText size={16} />
                    Quick Summary (CSV)
                  </Button>
                  <Button onClick={handleExportToCSV} variant="outline" className="flex items-center gap-2 bg-transparent">
                    <Download size={16} />
                    Export All Data (CSV)
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-white">
              <h3 className="text-lg font-semibold mb-4">Report Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Current Week Statistics</h4>
                  <ul className="space-y-1 text-sm">
                    <li>Total Students Tracked: {studentsData.length}</li>
                    <li>Average Mood Score: {averages.mood}/10</li>
                    <li>Average Stress Level: {averages.stress}/10</li>
                    <li>Average Sleep Duration: {averages.sleep} hours</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Risk Assessment</h4>
                  <ul className="space-y-1 text-sm">
                    <li>High Stress Students: {studentsData.filter((s) => s.stress >= 7).length}</li>
                    <li>Low Mood Students: {studentsData.filter((s) => s.mood <= 4).length}</li>
                    <li>High Anxiety Students: {studentsData.filter((s) => s.anxiety >= 7).length}</li>
                    <li>Students Needing Support: {studentsData.filter((s) => s.depression >= 6).length}</li>
                    <li>
                      Critical Cases:{" "}
                      {studentsData.filter((s) => s.depression >= 8 || s.anxiety >= 8 || s.stress >= 9).length}
                    </li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}