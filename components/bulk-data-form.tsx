"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Upload, Download } from "lucide-react"

interface BulkStudentData {
  name: string
  email: string
  mood: number
  stress: number
  sleep: number
  anxiety: number
  depression: number
}

interface BulkDataFormProps {
  onSubmit: (data: BulkStudentData[]) => void
  onCancel: () => void
  darkMode: boolean
}

export default function BulkDataForm({ onSubmit, onCancel, darkMode }: BulkDataFormProps) {
  const [csvData, setCsvData] = useState("")
  const [parsedData, setParsedData] = useState<BulkStudentData[]>([])
  const [error, setError] = useState("")

  const sampleCSV = `Name,Email,Mood,Stress,Sleep,Anxiety,Depression
John Doe,john@university.edu,7,6,7.5,4,3
Jane Smith,jane@university.edu,8,5,8.2,3,2
Mike Johnson,mike@university.edu,6,8,6.5,7,5
Sarah Wilson,sarah@university.edu,9,3,8.0,2,1
Tom Brown,tom@university.edu,5,7,6.8,6,4`

  const downloadSample = () => {
    const blob = new Blob([sampleCSV], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "sample-student-data.csv"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const parseCSV = () => {
    setError("")
    if (!csvData.trim()) {
      setError("Please enter CSV data")
      return
    }

    try {
      const lines = csvData.trim().split("\n")
      const headers = lines[0].split(",").map((h) => h.trim().toLowerCase())

      // Validate headers
      const requiredHeaders = ["name", "email", "mood", "stress", "sleep", "anxiety", "depression"]
      const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h))

      if (missingHeaders.length > 0) {
        setError(`Missing required columns: ${missingHeaders.join(", ")}`)
        return
      }

      const data: BulkStudentData[] = []

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map((v) => v.trim())

        if (values.length !== headers.length) {
          setError(`Row ${i + 1}: Incorrect number of columns`)
          return
        }

        const nameIndex = headers.indexOf("name")
        const emailIndex = headers.indexOf("email")
        const moodIndex = headers.indexOf("mood")
        const stressIndex = headers.indexOf("stress")
        const sleepIndex = headers.indexOf("sleep")
        const anxietyIndex = headers.indexOf("anxiety")
        const depressionIndex = headers.indexOf("depression")

        const mood = Number.parseFloat(values[moodIndex])
        const stress = Number.parseFloat(values[stressIndex])
        const sleep = Number.parseFloat(values[sleepIndex])
        const anxiety = Number.parseFloat(values[anxietyIndex])
        const depression = Number.parseFloat(values[depressionIndex])

        // Validate numeric values
        if (isNaN(mood) || mood < 1 || mood > 10) {
          setError(`Row ${i + 1}: Mood must be a number between 1-10`)
          return
        }
        if (isNaN(stress) || stress < 1 || stress > 10) {
          setError(`Row ${i + 1}: Stress must be a number between 1-10`)
          return
        }
        if (isNaN(sleep) || sleep < 0 || sleep > 24) {
          setError(`Row ${i + 1}: Sleep must be a number between 0-24`)
          return
        }
        if (isNaN(anxiety) || anxiety < 1 || anxiety > 10) {
          setError(`Row ${i + 1}: Anxiety must be a number between 1-10`)
          return
        }
        if (isNaN(depression) || depression < 1 || depression > 10) {
          setError(`Row ${i + 1}: Depression must be a number between 1-10`)
          return
        }

        // Validate email
        const email = values[emailIndex]
        if (!email.includes("@")) {
          setError(`Row ${i + 1}: Invalid email format`)
          return
        }

        data.push({
          name: values[nameIndex],
          email: email,
          mood,
          stress,
          sleep,
          anxiety,
          depression,
        })
      }

      setParsedData(data)
      setError("")
    } catch (err) {
      setError("Error parsing CSV data. Please check the format.")
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      setCsvData(content)
    }
    reader.readAsText(file)
  }

  const handleSubmit = () => {
    if (parsedData.length === 0) {
      setError("Please parse CSV data first")
      return
    }
    onSubmit(parsedData)
  }

  return (
    <div className="space-y-6">
      <Card className={`p-6 ${darkMode ? "bg-[#1e1e1e] border-[#2a2a2a]" : "bg-white"}`}>
        <h3 className="text-lg font-semibold mb-4">Bulk Student Data Import</h3>

        <div className="space-y-4">
          <div className="flex gap-4">
            <Button onClick={downloadSample} variant="outline" className="flex items-center gap-2 bg-transparent">
              <Download size={16} />
              Download Sample CSV
            </Button>

            <div className="flex items-center gap-2">
              <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" id="csv-upload" />
              <label htmlFor="csv-upload">
                <Button variant="outline" className="flex items-center gap-2 cursor-pointer bg-transparent">
                  <Upload size={16} />
                  Upload CSV File
                </Button>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              CSV Data (Name, Email, Mood, Stress, Sleep, Anxiety, Depression)
            </label>
            <Textarea
              value={csvData}
              onChange={(e) => setCsvData(e.target.value)}
              placeholder="Paste your CSV data here or upload a file..."
              rows={10}
              className="font-mono text-sm"
            />
          </div>

          {error && <div className="text-red-500 text-sm p-3 bg-red-50 dark:bg-red-900/20 rounded-md">{error}</div>}

          <div className="flex gap-4">
            <Button onClick={parseCSV} variant="outline">
              Parse CSV Data
            </Button>
            {parsedData.length > 0 && <Button onClick={handleSubmit}>Import {parsedData.length} Students</Button>}
            <Button onClick={onCancel} variant="outline">
              Cancel
            </Button>
          </div>
        </div>
      </Card>

      {parsedData.length > 0 && (
        <Card className={`p-6 ${darkMode ? "bg-[#1e1e1e] border-[#2a2a2a]" : "bg-white"}`}>
          <h4 className="text-lg font-semibold mb-4">Preview ({parsedData.length} students)</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={`border-b ${darkMode ? "border-gray-700" : "border-gray-200"}`}>
                  <th className="text-left p-2">Name</th>
                  <th className="text-left p-2">Email</th>
                  <th className="text-left p-2">Mood</th>
                  <th className="text-left p-2">Stress</th>
                  <th className="text-left p-2">Sleep</th>
                  <th className="text-left p-2">Anxiety</th>
                  <th className="text-left p-2">Depression</th>
                </tr>
              </thead>
              <tbody>
                {parsedData.slice(0, 5).map((student, index) => (
                  <tr key={index} className={`border-b ${darkMode ? "border-gray-700" : "border-gray-200"}`}>
                    <td className="p-2">{student.name}</td>
                    <td className="p-2">{student.email}</td>
                    <td className="p-2">{student.mood}/10</td>
                    <td className="p-2">{student.stress}/10</td>
                    <td className="p-2">{student.sleep}h</td>
                    <td className="p-2">{student.anxiety}/10</td>
                    <td className="p-2">{student.depression}/10</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {parsedData.length > 5 && (
              <p className="text-sm opacity-70 mt-2">Showing first 5 of {parsedData.length} students...</p>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
