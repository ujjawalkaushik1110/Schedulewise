"use client";

import React, { useState, useEffect } from 'react';
import type { ClassEntry } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ClassForm } from './class-form';
import { Button } from './ui/button';
import { MoreVertical, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const hours = Array.from({ length: 15 }, (_, i) => `${(i + 7).toString().padStart(2, '0')}:00`); // 7 AM to 9 PM

const timeToPosition = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return ((h - 7) * 60 + m) / 60; // 7 AM is the start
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
      ];
      const hash = Math.abs(classEntry.subject.split('').reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a }, 0));
      setColorClass(colors[hash % colors.length]);
    }, [classEntry.subject]);
  
    if (!colorClass) {
        return null;
    }

    return <>{children(colorClass)}</>;
}

interface TimetableViewProps {
  classes: ClassEntry[];
  setClasses: React.Dispatch<React.SetStateAction<ClassEntry[]>>;
}

export function TimetableView({ classes, setClasses }: TimetableViewProps) {
  const [editingClass, setEditingClass] = useState<ClassEntry | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const handleEdit = (classEntry: ClassEntry) => {
    setEditingClass(classEntry);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (classId: string) => {
    setClasses(prev => prev.filter(c => c.id !== classId));
  };
  
  return (
    <>
      <Card>
        <CardContent className="p-0">
          <div className="relative grid grid-cols-[auto_1fr_1fr_1fr_1fr_1fr_1fr_1fr] overflow-auto">
            {/* Time column */}
            <div className="col-start-1 row-start-1 sticky left-0 bg-background z-10">
              <div className="h-12 border-b border-r"></div>
              {hours.map(hour => (
                <div key={hour} className="h-24 flex items-start justify-center pt-1 pr-2 text-xs text-muted-foreground w-16 border-r">
                  {hour.split(':')[0]}:00
                </div>
              ))}
            </div>

            {/* Day headers */}
            {days.map((day, index) => (
              <div key={day} className={`col-start-${index + 2} row-start-1 text-center font-headline font-semibold p-3 border-b`}>
                {day}
              </div>
            ))}
            
            {/* Grid lines */}
            {hours.map((_, hourIndex) => (
              days.map((_, dayIndex) => (
                <div key={`${dayIndex}-${hourIndex}`} className={`col-start-${dayIndex + 2} row-start-${hourIndex + 2} border-b border-r`}></div>
              ))
            ))}

            {/* Class entries */}
            {classes.map(classEntry => {
              const top = timeToPosition(classEntry.startTime) * 6; // 1 hour = 6rem = 96px
              const duration = timeToPosition(classEntry.endTime) - timeToPosition(classEntry.startTime);
              const height = duration * 6; // 1 hour = 6rem

              return (
                <ClassColor key={classEntry.id} classEntry={classEntry}>
                  {(colorClass) => (
                    <div
                      className={`col-start-${classEntry.dayOfWeek + 2} row-start-2 row-span-15 absolute m-1 rounded-lg border p-2 overflow-hidden shadow-sm ${colorClass}`}
                      style={{ top: `${top}rem`, height: `${height}rem`, width: 'calc(100% - 0.5rem)' }}
                    >
                      <div className="flex justify-between items-start h-full">
                        <div className="flex flex-col text-xs w-full pr-4">
                          <p className="font-bold truncate">{classEntry.subject}</p>
                          <p className="truncate">{classEntry.professor}</p>
                          <p className="truncate">@{classEntry.room}</p>
                          <p className="text-xs mt-auto">{classEntry.startTime} - {classEntry.endTime}</p>
                        </div>
                        <AlertDialog>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0 -mr-2 -mt-2">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onClick={() => handleEdit(classEntry)}>Edit</DropdownMenuItem>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                            </DropdownMenuContent>
                          </DropdownMenu>
                           <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete your
                                  class '{classEntry.subject}' and remove its data from our servers.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(classEntry.id)}>
                                  Continue
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  )}
                </ClassColor>
              );
            })}
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Class</DialogTitle>
          </DialogHeader>
          {editingClass && (
            <ClassForm 
              classes={classes}
              setClasses={setClasses}
              closeDialog={() => { setIsEditDialogOpen(false); setEditingClass(null); }}
              existingClass={editingClass}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
