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

// A simple hashing function to get a color for a class
const stringToColor = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const color = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    return "00000".substring(0, 6 - color.length) + color;
};

const ClassColor = ({ classEntry, children }: { classEntry: ClassEntry, children: React.ReactNode }) => {
    const [color, setColor] = useState('FFFFFF');

    useEffect(() => {
        setColor(stringToColor(classEntry.subject));
    }, [classEntry.subject]);

    const style = {
        backgroundColor: `#${color}33`, // Add alpha for transparency
        borderColor: `#${color}`,
    };

    return (
        <div style={style} className="m-1 rounded-lg border p-2 overflow-hidden shadow-sm h-full">
            {children}
        </div>
    );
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

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Weekly Timetable</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <div className="relative grid grid-cols-[auto_repeat(7,1fr)]">
                    {/* Time labels */}
                    <div className="row-start-1 col-start-1" />
                    {hours.map(hour => (
                        <div key={hour} className="row-start-1 col-start-1 text-right pr-2 text-sm text-muted-foreground sticky top-0 bg-background/95 z-10" style={{ gridRow: `${hour - 6} / span 1`, marginTop: '-0.5rem' }}>
                            {hour}:00
                        </div>
                    ))}

                    {/* Day labels */}
                    {days.map((day, i) => (
                        <div key={i} className="col-start-2 row-start-1 text-center font-semibold p-2 border-b border-l sticky top-0 bg-background/95 z-10" style={{ gridColumn: `${i + 2} / span 1` }}>
                            {format(day, 'EEE')} <span className="text-muted-foreground font-normal">{format(day, 'd')}</span>
                        </div>
                    ))}

                    {/* Grid lines */}
                    <div className="col-start-2 col-span-7 grid grid-cols-7 grid-rows-15 h-[calc(15*3.5rem)]">
                        {Array.from({length: 7*15}).map((_,i) => (
                           <div key={i} className="border-l border-b h-[3.5rem]"></div>
                        ))}
                    </div>
                    
                    {/* Classes */}
                    {classes.map(classEntry => {
                        const startHour = parseInt(classEntry.startTime.split(':')[0]);
                        const startMinute = parseInt(classEntry.startTime.split(':')[1]);
                        const endHour = parseInt(classEntry.endTime.split(':')[0]);
                        const endMinute = parseInt(classEntry.endTime.split(':')[1]);

                        const topOffset = ((startHour - 7) * 3.5) + (startMinute / 60 * 3.5);
                        const durationInHours = (endHour - startHour) + (endMinute - startMinute) / 60;
                        const height = durationInHours * 3.5;

                        return (
                            <div
                                key={classEntry.id}
                                className={`col-start-${classEntry.dayOfWeek + 2} absolute w-full pr-1`}
                                style={{
                                    top: `${topOffset}rem`,
                                    height: `${height}rem`,
                                }}
                            >
                                <ClassColor classEntry={classEntry}>
                                    <p className="font-bold text-sm">{classEntry.subject}</p>
                                    <p className="text-xs text-muted-foreground">{classEntry.professor} @ {classEntry.room}</p>
                                    <p className="text-xs text-muted-foreground">{classEntry.startTime} - {classEntry.endTime}</p>
                                </ClassColor>
                            </div>
                        );
                    })}

                    {/* Tasks */}
                    {tasks.map(task => {
                        const dueDate = parseISO(task.dueDate + 'T00:00:00');
                        const dayIndex = days.findIndex(day => format(day, 'yyyy-MM-dd') === format(dueDate, 'yyyy-MM-dd'));

                        if (dayIndex !== -1) {
                            const associatedClass = classes.find(c => c.id === task.classId);
                            const taskHour = associatedClass ? parseInt(associatedClass.startTime.split(':')[0]) - 1 : 7; // show before class or at start of day
                            const topOffset = ((taskHour - 7) * 3.5);

                             return (
                                <div key={task.id} className="absolute w-full pr-1" style={{
                                    gridColumn: `${dayIndex + 2} / span 1`,
                                    top: `${topOffset}rem`,
                                    height: '3.5rem',
                                }}>
                                    <div className={`m-1 p-2 rounded-lg border-l-4 ${task.isCompleted ? 'border-green-500 bg-green-500/10' : 'border-destructive bg-destructive/10'}`}>
                                        <p className={`font-semibold text-sm ${task.isCompleted ? 'line-through text-muted-foreground' : ''}`}>{task.title}</p>
                                        <p className="text-xs text-muted-foreground">Due: {format(dueDate, 'MMM d')}</p>
                                    </div>
                                </div>
                            );
                        }
                        return null;
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
