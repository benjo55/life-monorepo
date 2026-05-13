declare module "react-big-calendar" {
  import { ComponentType } from "react";

  export interface Event {
    title: string;
    start: Date;
    end: Date;
    allDay?: boolean;
    [key: string]: unknown;
  }

  export interface CalendarProps {
    events: Event[];
    startAccessor?: string | ((event: Event) => Date);
    endAccessor?: string | ((event: Event) => Date);
    titleAccessor?: string | ((event: Event) => string);
    defaultView?: string;
    views?: string[];
    localizer: unknown;
    [key: string]: unknown;
  }

  const Calendar: ComponentType<CalendarProps>;

  export function momentLocalizer(moment: unknown): unknown;
  export function dateFnsLocalizer(options: unknown): unknown;

  export default Calendar;
}
