'use client'

import { TaskItem } from './task-item'
import type { Task } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { FileText } from 'lucide-react'

interface TaskListProps {
  tasks: Task[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}

export function TaskList({ tasks, onToggle, onDelete }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-12 text-center border-dashed">
        <CardHeader>
            <div className="mx-auto bg-secondary p-3 rounded-full">
                <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
        </CardHeader>
        <CardContent>
          <CardTitle className="text-xl font-semibold">No Tasks Yet</CardTitle>
          <p className="mt-2 text-muted-foreground">
            Your daily plan is empty. Click "Add Task" to get started!
          </p>
        </CardContent>
      </Card>
    )
  }
  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
