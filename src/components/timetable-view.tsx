"use client";

import React, { useState, useEffect } from 'react';
import type { ClassEntry, Task } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CheckCircle, Circle, Clock } from 'lucide-react';
import { startOfWeek, addDays, format, getDay, parseISO } from 'date-fns';

const hours = Array.from({ length: 15 }, (_, i) => `${(i + 7).toString().padStart(2, '0')}:00`); // 7 AM to 9 PM

const timeToPosition = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  const totalMinutes = (h - 7) * 60 + m;
  return totalMinutes / (15 * 60); // As a fraction of the total time span (7am to 10pm)
};

const ClassColor = ({ classEntry, children }: { classEntry: ClassEntry, children: (colorClass: string) => React.ReactNode }) => {
    const [colorClass, setColorClass] = useState('');
  
    useEffect(() => {
      const colors = [
        "bg-blue-200/50 border-blue-400 text-blue-800 dark:bg-blue-900/50 dark:border-blue-700 dark:text-blue-200",
        "bg-green-200/50 border-green-400 text-green-800 dark:bg-green-900/50 dark:border-green-700 dark:text-green-200",
        "bg-purple-200/50 border-purple-400 text-purple-800 dark:bg-purple-900/50 dark:border-purple-700 dark:text-purple-200",
        "bg-yellow-200/50 border-yellow-400 text-yellow-800 dark:bg-yellow-900/50 dark:border-yellow-700 dark:text-yellow-200",
        "bg-pink-200/50 border-pink-400 text-pink-800 dark:bg-pink-900/50 dark:border-pink-700 dark:text-pink-200",
        "bg-indigo-200/50 border-indigo-400 text-indigo-800 dark:bg-indigo-900/50 dark:border-indigo-700 dark:text-indigo-200",
        "bg-red-200/50 border-red-400 text-red-800 dark:bg-red-900/50 dark:border-red-700 dark:text-red-200",
      ];
      if (classEntry.subject) {
        const hash = Math.abs(classEntry.subject.split('').reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a }, 0));
        setColorClass(colors[hash % colors.length]);
      }
    }, [classEntry.subject]);
  
    if (!colorClass) {
        return null;
    }

    return <>{children(colorClass)}</>;
}

interface TimetableViewProps {
  classes: ClassEntry[];
  tasks: Task[];
}

export function TimetableView({ classes, tasks }: TimetableViewProps) {
  const [week, setWeek] = useState<Date[]>([]);

  useEffect(() => {
    const today = new Date();
    // Setting Sunday as the start of the week
    const start = startOfWeek(today, { weekStartsOn: 0 }); 
    const currentWeek = Array.from({ length: 7 }).map((_, i) => addDays(start, i));
    setWeek(currentWeek);
  }, []);
  
  const getTasksForDay = (day: Date) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    return tasks.filter(task => task.dueDate === dateStr);
  };

  return (
    <Card>
      <CardContent className="p-0">
        <TooltipProvider>
          <div className="grid grid-cols-7 divide-x divide-border border-b border-border">
            {week.map(day => (
              <div key={day.toISOString()} className="text-center p-3 font-headline font-semibold">
                <div>{format(day, 'EEE')}</div>
                <div className="text-sm text-muted-foreground">{format(day, 'd')}</div>
              </div>
            ))}
          </div>

          <div className="relative grid grid-cols-7 h-[70vh] divide-x divide-border">
            {/* Grid lines */}
            {Array.from({ length: 14 }).map((_, i) => (
              <div key={i} className="col-span-7 h-px bg-border absolute w-full" style={{top: `calc(${(i+1) * 100/15}%)`}} />
            ))}

            {/* Time column (for context, not displayed) */}
            {/* Class entries */}
            {classes.map(classEntry => {
              const top = timeToPosition(classEntry.startTime) * 100;
              const duration = timeToPosition(classEntry.endTime) - timeToPosition(classEntry.startTime);
              const height = duration * 100;

              return (
                <ClassColor key={classEntry.id} classEntry={classEntry}>
                  {(colorClass) => (
                    <div
                      className={`col-start-${classEntry.dayOfWeek + 1} absolute mx-1 rounded-lg border p-2 overflow-hidden shadow-sm ${colorClass}`}
                      style={{ top: `${top}%`, height: `${height}%`, width: 'calc(100% - 0.5rem)' }}
                    >
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex flex-col text-xs w-full h-full">
                            <p className="font-bold truncate">{classEntry.subject}</p>
                            <p className="truncate text-xs">{classEntry.professor}</p>
                            <p className="truncate text-xs">@{classEntry.room}</p>
                            <p className="text-xs mt-auto">{classEntry.startTime} - {classEntry.endTime}</p>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{classEntry.subject}</p>
                          <p>{classEntry.professor} @ {classEntry.room}</p>
                          <p>{classEntry.startTime} - {classEntry.endTime}</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  )}
                </ClassColor>
              );
            })}

            {/* Task Entries */}
            {week.map(day => {
              const dayIndex = getDay(day); // 0 for Sunday, ..., 6 for Saturday
              const dayTasks = getTasksForDay(day);

              return (
                <div key={day.toISOString()} className={`col-start-${dayIndex + 1} row-start-1 p-1 pt-14 space-y-1 overflow-y-auto`}>
                  {dayTasks.map(task => (
                     <Tooltip key={task.id}>
                        <TooltipTrigger asChild>
                          <div className={`flex items-start gap-2 p-2 text-xs rounded-md ${task.isCompleted ? 'bg-green-900/50 border border-green-700' : 'bg-secondary/60'}`}>
                            {task.isCompleted ? <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 shrink-0" /> : <Clock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />}
                            <p className={`truncate ${task.isCompleted ? 'line-through text-muted-foreground' : ''}`}>{task.title}</p>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{task.title}</p>
                          <p>Due: {format(parseISO(task.dueDate), 'PPP')}</p>
                          <p>Status: {task.isCompleted ? "Completed" : "Pending"}</p>
                        </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              )
            })}
             {/* Time Gutter */}
             <div className="col-start-1 col-end-8 row-start-1 row-end-2 absolute top-0 left-0 w-full h-full pointer-events-none">
              <div className="absolute -left-12 top-0 bottom-0 w-12 text-right">
                {hours.map(hour => (
                    <div key={hour} className="absolute text-xs text-muted-foreground" style={{top: `calc(${timeToPosition(hour) * 100}% - 0.5rem)`}}>
                        {hour.split(':')[0]}:00
                    </div>
                ))}
              </div>
            </div>

          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
