'use client'

import { MoreVertical, Trash2 } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import type { Task } from '@/lib/types'
import { cn } from '@/lib/utils'
import { TaskIcon } from './task-icons'

interface TaskItemProps {
  task: Task
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  return (
    <Card
      className={cn(
        'transition-all duration-300',
        task.isCompleted && 'bg-accent/20 border-accent'
      )}
    >
      <CardHeader className="flex flex-row items-start gap-4 space-y-0 p-4">
        <div className="flex items-center space-x-4">
            <Checkbox
                id={`task-${task.id}`}
                checked={task.isCompleted}
                onCheckedChange={() => onToggle(task.id)}
                aria-label={`Mark task "${task.title}" as ${task.isCompleted ? 'incomplete' : 'complete'}`}
                className="h-5 w-5"
            />
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <TaskIcon category={task.category} className="h-5 w-5 text-secondary-foreground" />
            </div>
        </div>
        <div className="flex-1">
          <CardTitle
            className={cn(
              'text-lg',
              task.isCompleted && 'line-through text-muted-foreground'
            )}
          >
            {task.title}
          </CardTitle>
          <CardDescription
            className={cn(
              'mt-1',
              task.isCompleted && 'line-through text-muted-foreground'
            )}
          >
            Scheduled for {task.time}
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
            {task.recurring !== 'none' && <Badge variant="secondary" className="capitalize">{task.recurring}</Badge>}
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">More options</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onDelete(task.id)} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      {task.description && (
        <CardContent className="px-4 pb-4 pt-0">
          <p
            className={cn(
              'text-sm text-muted-foreground',
              task.isCompleted && 'line-through'
            )}
          >
            {task.description}
          </p>
        </CardContent>
      )}
    </Card>
  )
}
