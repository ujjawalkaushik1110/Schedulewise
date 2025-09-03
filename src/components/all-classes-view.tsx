"use client";

import { useState } from 'react';
import type { ClassEntry } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreVertical, Trash2, Edit } from "lucide-react";
import { ClassForm } from './class-form';

interface AllClassesViewProps {
  classes: ClassEntry[];
  setClasses: React.Dispatch<React.SetStateAction<ClassEntry[]>>;
}

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function AllClassesView({ classes, setClasses }: AllClassesViewProps) {
  const [editingClass, setEditingClass] = useState<ClassEntry | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const handleEdit = (classEntry: ClassEntry) => {
    setEditingClass(classEntry);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (classId: string) => {
    setClasses(prev => prev.filter(c => c.id !== classId));
  };

  if (classes.length === 0) {
    return (
        <Card className="text-center p-10">
            <CardContent>
                <p className="text-muted-foreground">You have no classes. Add one to get started!</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>All Scheduled Classes</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {classes.sort((a,b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime)).map(classEntry => (
              <li key={classEntry.id} className="flex items-center justify-between p-4 rounded-md bg-secondary/50">
                <div className="flex-grow">
                  <p className="font-bold">{classEntry.subject}</p>
                  <p className="text-sm text-muted-foreground">{classEntry.professor} @ {classEntry.room}</p>
                  <p className="text-sm text-muted-foreground">
                    {days[classEntry.dayOfWeek]}, {classEntry.startTime} - {classEntry.endTime}
                  </p>
                </div>
                <AlertDialog>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(classEntry)}>
                        <Edit className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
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
                        class '{classEntry.subject}'.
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
              </li>
            ))}
          </ul>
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
