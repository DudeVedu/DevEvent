import { notFound } from "next/navigation";
import Image from "next/image";
import BookEvent from "@/app/components/BookEvent";
import { get } from "http";
import { getSimilarEventsBySlug } from "@/lib/actions/events.actions";
import { IEvent } from "@/database/event.model";
import EventCard from "@/app/components/EventCard";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL
const EventDetailItem = ({alt , icon, label}: {alt:string; icon: string; label:string}) => (
  <div className="flex-row-gap-2 items-center">
    <Image src={icon} alt={alt} height={17} width={17}/>
    <p>{label}</p>
  </div>
)

const EventAgenda = ({agendaItems} : {agendaItems : string[]}) => {
    return(
      <div className="agenda">
        <h2>Agenda</h2>
        <ul>
          {agendaItems.map((item)=>{
            return <li key={item}>{item}</li>
          })}
        </ul>
      </div>
    )
}

const EventTags = ({tags} : {tags:string[]})=>{
  return(
    <div className="flex flex-row gap-1.5 flex-wrap">
      {
        tags.map((tag)=>{
          return(
            <div className="pill" key={tag}>{tag}</div>
          )
        })
      }
    </div>
  )
}

const EventDetailsPage = async ( {params} : {params :Promise<{slug:string}>}) => {
 
    const {slug} = await params; 
    const request = await fetch(`${BASE_URL}/api/events/${slug}`);
    const {event : {organizer, description,image,tags,audience,location,mode,agenda,overview,date,time}} = await request.json()
    if(!description) return notFound()
    const bookings = 10
    const similarEvents : IEvent[] = await getSimilarEventsBySlug(slug);
    
    return (
    <section id="event">
      <div className="header">
        <h1> Event Description</h1>
        <p >{description}</p>
      </div>

      <div className="details">

        <div className="content">
          <Image src={image} alt="Event Banner" width={800} height={800} className="banner"/>
        
          <section className="flex-col-gap-2">
            <h2>Overview</h2>
            <p>{overview}</p>
          </section>

          <section className="flex-col-gap-2">
            <h2>Event Details</h2>
            <EventDetailItem alt="calendar" icon="/icons/calendar.svg" label={date}/>
            <EventDetailItem alt="calendar" icon="/icons/clock.svg" label={time}/>
            <EventDetailItem alt="location" icon="/icons/pin.svg" label={location}/>
            <EventDetailItem alt="mode" icon="/icons/mode.svg" label={mode}/>
            <EventDetailItem alt="audience" icon="/icons/audience.svg" label={audience}/>

          </section>
        
          <EventAgenda agendaItems={JSON.parse(agenda[0])}/>

          <section>
            <EventTags tags={JSON.parse(tags[0])}/>
          </section>

        </div>

        <aside className="booking">

          <div className="booking">
            <h2>Book Your Spot</h2>
            {
              bookings > 0 ? (
                <p className="text-sm">Join {bookings} people who have already booked their spot</p>
              ):(
                <p className="text-sm">Be the first one to book your spot!</p>
              )
            }

            <BookEvent />
          </div>
        </aside>
      </div>

      <div className="flex flex-col gap-4 pt-20 w-full">
        <h2>Similar Events You May Like</h2>
        <div className="events">
              {similarEvents.length > 0 && similarEvents.map((similarEvent : IEvent)=>(
                <EventCard key={similarEvent.id} {...similarEvent}/>
              ))}
        </div>
      </div>
    </section>
  )
}

export default EventDetailsPage
