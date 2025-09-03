"use client";
import React, { useState, useEffect } from 'react';
import type { ClassEntry, Task } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, startOfWeek, addDays, parseISO } from 'date-fns';

interface TimetableViewProps {
    classes: ClassEntry[];
    tasks: Task[];
}

const hours = Array.from({ length: 15 }, (_, i) => i + 7); // 7am to 9pm

const predefinedColors = [
    'bg-sky-200/50 border-sky-400',
    'bg-emerald-200/50 border-emerald-400',
    'bg-amber-200/50 border-amber-400',
    'bg-rose-200/50 border-rose-400',
    'bg-indigo-200/50 border-indigo-400',
    'bg-fuchsia-200/50 border-fuchsia-400',
    'bg-teal-200/50 border-teal-400',
];
const darkPredefinedColors = [
    'dark:bg-sky-800/30 dark:border-sky-600',
    'dark:bg-emerald-800/30 dark:border-emerald-600',
    'dark:bg-amber-800/30 dark:border-amber-600',
    'dark:bg-rose-800/30 dark:border-rose-600',
    'dark:bg-indigo-800/30 dark:border-indigo-600',
    'dark:bg-fuchsia-800/30 dark:border-fuchsia-600',
    'dark:bg-teal-800/30 dark:border-teal-600',
];

const stringToColorIndex = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash % predefinedColors.length);
};

export function TimetableView({ classes, tasks }: TimetableViewProps) {
    const [currentWeek, setCurrentWeek] = useState<Date | null>(null);

    useEffect(() => {
        setCurrentWeek(new Date());
    }, []);

    if (!currentWeek) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Weekly Timetable</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-center p-10">
                        <p className="text-muted-foreground">Loading timetable...</p>
                    </div>
                </CardContent>
            </Card>
        );
    }
    
    const weekStartsOn = 0; // Sunday
    const weekStart = startOfWeek(currentWeek, { weekStartsOn });

    const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    if (classes.length === 0 && tasks.length === 0) {
        return (
            <Card className="text-center p-10">
                <CardContent>
                    <p className="text-muted-foreground">You have no classes or tasks. Add some to see your timetable!</p>
                </CardContent>
            </Card>
        );
    }
    
    // Calculate grid layout
    const gridRowHeight = '4rem';
    const gridBaseRow = 7;
    const totalRows = hours.length;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Weekly Timetable</CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
                <div className="relative grid grid-cols-[auto_repeat(7,minmax(120px,1fr))] min-w-[800px]">
                    {/* Time Column */}
                    <div className="row-start-2 col-start-1 grid" style={{gridTemplateRows: `repeat(${totalRows}, ${gridRowHeight})`}}>
                        {hours.map(hour => (
                            <div key={hour} className="text-right pr-2 text-sm text-muted-foreground -translate-y-1/2">
                                {hour > 12 ? hour-12 : hour}{hour >= 12 ? 'p' : 'a'}m
                            </div>
                        ))}
                    </div>

                    {/* Day Headers */}
                    {days.map((day, i) => (
                        <div key={i} className="col-start-auto row-start-1 text-center font-semibold p-2 border-b border-l sticky top-0 bg-background/95 z-10" style={{ gridColumn: `${i + 2}` }}>
                            {format(day, 'EEE')} <span className="text-muted-foreground font-normal">{format(day, 'd')}</span>
                        </div>
                    ))}

                    {/* Grid Background */}
                    <div className="col-start-2 col-span-7 row-start-2 grid grid-cols-7" style={{gridTemplateRows: `repeat(${totalRows}, ${gridRowHeight})`}}>
                        {Array.from({length: 7 * totalRows}).map((_,i) => (
                           <div key={i} className="border-l border-t"></div>
                        ))}
                    </div>
                    
                    {/* Events Container */}
                    <div className="col-start-2 col-span-7 row-start-2 relative grid grid-cols-7" style={{gridTemplateRows: `repeat(${totalRows * 4}, calc(${gridRowHeight}/4))`}}>
                        {/* Classes */}
                        {classes.map(classEntry => {
                            const start = new Date(`1970-01-01T${classEntry.startTime}`);
                            const end = new Date(`1970-01-01T${classEntry.endTime}`);
                            
                            const startRow = ((start.getHours() - gridBaseRow) * 4) + Math.floor(start.getMinutes() / 15) + 1;
                            const endRow = ((end.getHours() - gridBaseRow) * 4) + Math.ceil(end.getMinutes() / 15) + 1;
                            const duration = endRow - startRow;

                            const colorIndex = stringToColorIndex(classEntry.subject);
                            const colorClass = `${predefinedColors[colorIndex]} ${darkPredefinedColors[colorIndex]}`;

                            return (
                                <div
                                    key={classEntry.id}
                                    className={`relative m-1 p-2 rounded-lg border shadow-sm flex flex-col overflow-hidden ${colorClass}`}
                                    style={{
                                        gridColumn: classEntry.dayOfWeek + 1,
                                        gridRowStart: startRow,
                                        gridRowEnd: `span ${duration}`,
                                    }}
                                >
                                    <p className="font-bold text-sm truncate">{classEntry.subject}</p>
                                    <p className="text-xs opacity-80 truncate">{classEntry.professor}</p>
                                    <p className="text-xs opacity-60 mt-auto">{classEntry.startTime} - {classEntry.endTime}</p>
                                </div>
                            );
                        })}

                        {/* Tasks */}
                        {tasks.map(task => {
                            const dueDate = parseISO(task.dueDate + 'T00:00:00');
                            const dayIndex = days.findIndex(day => format(day, 'yyyy-MM-dd') === format(dueDate, 'yyyy-MM-dd'));

                            if (dayIndex !== -1) {
                                const associatedClass = classes.find(c => c.id === task.classId);
                                const taskStart = associatedClass ? new Date(`1970-01-01T${associatedClass.startTime}`) : new Date(`1970-01-01T07:00:00`);
                                const taskHour = taskStart.getHours();
                                const taskMinute = taskStart.getMinutes();
                                
                                const startRow = ((taskHour - gridBaseRow) * 4) + Math.floor(taskMinute / 15) - 2;

                                 return (
                                    <div key={task.id} 
                                        className="relative mx-1"
                                        style={{
                                            gridColumn: dayIndex + 1,
                                            gridRowStart: Math.max(1, startRow),
                                            gridRowEnd: `span 4`,
                                    }}>
                                        <div className={`p-2 rounded-lg border-l-4 ${task.isCompleted ? 'border-green-500 bg-green-500/10' : 'border-destructive bg-destructive/10'}`}>
                                            <p className={`font-semibold text-sm ${task.isCompleted ? 'line-through text-muted-foreground' : ''}`}>{task.title}</p>
                                            <p className="text-xs text-muted-foreground">Due Today</p>
                                        </div>
                                    </div>
                                );
                            }
                            return null;
                        })}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
