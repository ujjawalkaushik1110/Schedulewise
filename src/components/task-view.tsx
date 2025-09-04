"use client";

import React from 'react';
import type { Task, ClassEntry } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from './ui/button';
import { Trash2, Bell } from 'lucide-react';
import { format, isPast, isToday, isTomorrow, parseISO, subHours } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface TaskViewProps {
    tasks: Task[];
    setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
    classes: ClassEntry[];
}

const groupTasksByDate = (tasks: Task[]) => {
    return tasks.reduce((acc, task) => {
        const date = task.dueDate;
        if (!acc[date]) {
            acc[date] = [];
        }
        acc[date].push(task);
        return acc;
    }, {} as Record<string, Task[]>);
};

export function TaskView({ tasks, setTasks, classes }: TaskViewProps) {
    const { toast } = useToast();

    const handleToggleComplete = (taskId: string) => {
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t));
    };
    
    const handleDeleteTask = (taskId: string) => {
        setTasks(prev => prev.filter(t => t.id !== taskId));
    };

    const handleSetReminder = (task: Task) => {
        if (!('Notification' in window)) {
            toast({ variant: "destructive", title: "This browser does not support desktop notification."});
            return;
        }

        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                const dueDate = parseISO(`${task.dueDate}T23:59:59`);
                const reminderTime = subHours(dueDate, 1);
                const now = new Date();

                if (reminderTime < now) {
                    toast({ variant: "destructive", title: "Cannot set reminder in the past."});
                    return;
                }

                const timeUntilReminder = reminderTime.getTime() - now.getTime();

                setTimeout(() => {
                    new Notification('Task Reminder', {
                        body: `Your task "${task.title}" is due in 1 hour!`,
                        icon: '/favicon.ico'
                    });
                }, timeUntilReminder);

                toast({ title: "Reminder set!", description: `You will be reminded 1 hour before "${task.title}" is due.`});
            } else {
                toast({ variant: "destructive", title: "Notification permission denied."});
            }
        });
    };

    const getClassName = (classId?: string) => {
        if (!classId) return '';
        return classes.find(c => c.id === classId)?.subject || '';
    };

    const groupedTasks = groupTasksByDate([...tasks].sort((a,b) => a.isCompleted === b.isCompleted ? 0 : a.isCompleted ? 1 : -1));
    const sortedDates = Object.keys(groupedTasks).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    const formatDateHeading = (dateStr: string) => {
        const date = parseISO(dateStr + 'T00:00:00');
        if (isPast(date) && !isToday(date)) return `Overdue - ${format(date, 'MMMM d')}`;
        if (isToday(date)) return 'Today';
        if (isTomorrow(date)) return 'Tomorrow';
        return format(date, 'EEEE, MMMM d');
    };

    if (tasks.length === 0) {
        return (
            <Card className="text-center p-10">
                <CardContent>
                    <p className="text-muted-foreground">You have no tasks. Add one to get started!</p>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <div className="space-y-6">
            {sortedDates.map(date => (
                <Card key={date}>
                    <CardHeader>
                        <CardTitle className={`font-headline ${isPast(parseISO(date + 'T00:00:00')) && !isToday(parseISO(date + 'T00:00:00')) ? 'text-destructive' : ''}`}>
                            {formatDateHeading(date)}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-3">
                            {groupedTasks[date].map(task => (
                                <li key={task.id} className="flex items-center justify-between p-3 rounded-md bg-secondary/50">
                                    <div className="flex items-center gap-4">
                                        <Checkbox 
                                            id={`task-${task.id}`}
                                            checked={task.isCompleted}
                                            onCheckedChange={() => handleToggleComplete(task.id)}
                                        />
                                        <div>
                                            <label htmlFor={`task-${task.id}`} className={`font-medium ${task.isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                                                {task.title}
                                            </label>
                                            {task.classId && getClassName(task.classId) && <p className="text-xs text-muted-foreground">{getClassName(task.classId)}</p>}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleSetReminder(task)} disabled={task.isCompleted}>
                                            <Bell className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDeleteTask(task.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
