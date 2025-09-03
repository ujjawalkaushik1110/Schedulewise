"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import type { ClassEntry } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { detectScheduleConflicts } from "@/ai/flows/conflict-detection-tool";

const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;

const formSchema = z.object({
  subject: z.string().min(2, "Subject must be at least 2 characters."),
  professor: z.string().min(2, "Professor name must be at least 2 characters."),
  room: z.string().min(1, "Room is required."),
  dayOfWeek: z.string().transform(Number),
  startTime: z.string().regex(timeRegex, "Invalid time format (HH:MM)."),
  endTime: z.string().regex(timeRegex, "Invalid time format (HH:MM)."),
}).refine(data => data.endTime > data.startTime, {
  message: "End time must be after start time.",
  path: ["endTime"],
});

interface ClassFormProps {
  classes: ClassEntry[];
  setClasses: React.Dispatch<React.SetStateAction<ClassEntry[]>>;
  closeDialog: () => void;
  existingClass?: ClassEntry;
}

export function ClassForm({ classes, setClasses, closeDialog, existingClass }: ClassFormProps) {
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: existingClass ? {
        ...existingClass,
        dayOfWeek: String(existingClass.dayOfWeek),
    } : {
      subject: "",
      professor: "",
      room: "",
      dayOfWeek: "1",
      startTime: "09:00",
      endTime: "10:30",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const newClass: ClassEntry = { 
        id: existingClass?.id || crypto.randomUUID(), 
        ...values,
        dayOfWeek: Number(values.dayOfWeek),
    };

    const futureClasses = existingClass
      ? classes.map(c => (c.id === existingClass.id ? newClass : c))
      : [...classes, newClass];
    
    const conflictResult = await detectScheduleConflicts({ schedule: futureClasses });

    if (conflictResult.hasConflicts) {
      // Find the conflicting classes to display in the toast
      const conflictingClass = futureClasses.find(c => 
        c.id !== newClass.id && 
        (c.id === conflictResult.conflicts[0].class1Id || c.id === conflictResult.conflicts[0].class2Id)
      );

      toast({
        variant: "destructive",
        title: "Schedule Conflict Detected!",
        description: `Your class '${newClass.subject}' conflicts with '${conflictingClass?.subject}'. Please check the times.`,
      });
    } else {
        if (existingClass) {
          setClasses(prev => prev.map(c => (c.id === existingClass.id ? newClass : c)));
        } else {
          setClasses(prev => [...prev, newClass]);
        }
        toast({
            title: `Class ${existingClass ? 'updated' : 'added'}!`,
            description: `${values.subject} has been successfully ${existingClass ? 'updated' : 'added'} to your schedule.`,
        });
        closeDialog();
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="subject" render={({ field }) => (
          <FormItem><FormLabel>Subject</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="professor" render={({ field }) => (
          <FormItem><FormLabel>Professor</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="room" render={({ field }) => (
          <FormItem><FormLabel>Room</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="dayOfWeek" render={({ field }) => (
          <FormItem>
            <FormLabel>Day of Week</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
              <FormControl><SelectTrigger><SelectValue placeholder="Select a day" /></SelectTrigger></FormControl>
              <SelectContent>
                {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day, i) => (
                  <SelectItem key={day} value={String(i)}>{day}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="startTime" render={({ field }) => (
            <FormItem><FormLabel>Start Time</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="endTime" render={({ field }) => (
            <FormItem><FormLabel>End Time</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
        </div>
        <Button type="submit" className="w-full">{existingClass ? "Save Changes" : "Add Class"}</Button>
      </form>
    </Form>
  );
}
