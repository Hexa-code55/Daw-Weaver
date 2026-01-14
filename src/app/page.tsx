'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { AddTaskDialog } from '@/components/add-task-dialog';
import { TaskList } from '@/components/task-list';
import type { Task } from '@/lib/types';
import { getPrioritizedTasks } from './actions';
import { useToast } from '@/hooks/use-toast';

// Dummy data for initial state
const initialTasks: Task[] = [
  {
    id: '1',
    title: 'Morning Stand-up Meeting',
    time: '09:00',
    category: 'meeting',
    isCompleted: true,
    recurring: 'daily',
    description: 'Quick sync with the development team.'
  },
  {
    id: '2',
    title: 'Design new dashboard components',
    time: '10:30',
    category: 'work',
    isCompleted: false,
    recurring: 'none',
    description: 'Focus on UI/UX for the analytics page.'
  },
  {
    id: '3',
    title: 'Pick up groceries',
    time: '17:00',
    category: 'errand',
    isCompleted: false,
    recurring: 'none',
    description: 'Milk, bread, eggs, and vegetables.'
  },
  {
    id: '4',
    title: 'Evening workout session',
    time: '18:30',
    category: 'health',
    isCompleted: false,
    recurring: 'weekly'
  }
];

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const { toast } = useToast();
  const alarmTimeouts = useRef<NodeJS.Timeout[]>([]);

  const completionPercentage = useMemo(() => {
    if (tasks.length === 0) return 0;
    const completedTasks = tasks.filter((task) => task.isCompleted).length;
    return (completedTasks / tasks.length) * 100;
  }, [tasks]);

  useEffect(() => {
    // Clear existing timeouts
    alarmTimeouts.current.forEach(clearTimeout);
    alarmTimeouts.current = [];

    const now = new Date();

    tasks.forEach((task) => {
      if (!task.isCompleted) {
        const [hours, minutes] = task.time.split(':').map(Number);
        const taskTime = new Date();
        taskTime.setHours(hours, minutes, 0, 0);

        if (taskTime > now) {
          const timeoutId = setTimeout(() => {
            toast({
              title: `🔔 It's time for: ${task.title}`,
              description: `Your scheduled task at ${task.time} is starting now.`,
            });
          }, taskTime.getTime() - now.getTime());
          alarmTimeouts.current.push(timeoutId);
        }
      }
    });

    return () => {
      alarmTimeouts.current.forEach(clearTimeout);
    };
  }, [tasks, toast]);


  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'isCompleted'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: crypto.randomUUID(),
      isCompleted: false,
    };
    setTasks((prevTasks) => [...prevTasks, newTask]);
    setIsDialogOpen(false);
    toast({
      title: 'Task Added',
      description: `"${newTask.title}" has been added to your plan.`,
    });
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, isCompleted: !task.isCompleted } : task
      )
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));
    toast({
        variant: 'destructive',
        title: 'Task Removed',
        description: 'The task has been successfully removed.',
    });
  };

  const handleAiPrioritize = async () => {
    setIsAiLoading(true);
    try {
      const prioritized = await getPrioritizedTasks(tasks);
      setTasks(prioritized);
      toast({
        title: 'Tasks Prioritized!',
        description: 'Your schedule has been optimized by AI.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'AI Prioritization Failed',
        description: 'Could not prioritize tasks. Please try again.',
      });
    } finally {
      setIsAiLoading(false);
    }
  };
  
  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => a.time.localeCompare(b.time));
  }, [tasks]);

  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl">
        <header className="mb-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <h1 className="text-4xl font-bold text-foreground font-headline">
            Day Weaver
          </h1>
          <div className="flex gap-2">
            <Button onClick={() => setIsDialogOpen(true)} variant="outline">
              <Plus className="mr-2 h-4 w-4" /> Add Task
            </Button>
            <Button onClick={handleAiPrioritize} disabled={isAiLoading}>
              {isAiLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Prioritize with AI
            </Button>
          </div>
        </header>

        <div className="mb-6 space-y-2">
            <p className="text-sm text-muted-foreground">{`Today's Progress: ${Math.round(completionPercentage)}%`}</p>
            <Progress value={completionPercentage} className="w-full h-2" />
        </div>
        
        <TaskList
          tasks={sortedTasks}
          onToggle={handleToggleTask}
          onDelete={handleDeleteTask}
        />
      </div>

      <AddTaskDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onAddTask={handleAddTask}
      />
    </main>
  );
}
