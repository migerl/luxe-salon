import { db } from '../src/lib/db';

async function seed() {
  // Create Services
  const services = await Promise.all([
    db.service.create({ data: { name: 'Classic Haircut', description: 'Precision cut tailored to your face shape and style preferences', duration: 45, price: 45, category: 'Hair', image: '/services/haircut.jpg' } }),
    db.service.create({ data: { name: 'Hair Coloring', description: 'Full color, highlights, or balayage by expert colorists', duration: 120, price: 120, category: 'Hair', image: '/services/coloring.jpg' } }),
    db.service.create({ data: { name: 'Blowout & Styling', description: 'Professional blowout with heat styling for any occasion', duration: 60, price: 55, category: 'Hair', image: '/services/blowout.jpg' } }),
    db.service.create({ data: { name: 'Keratin Treatment', description: 'Smooth, frizz-free hair for up to 3 months', duration: 150, price: 200, category: 'Hair', image: '/services/keratin.jpg' } }),
    db.service.create({ data: { name: 'Gel Manicure', description: 'Long-lasting gel polish with nail art options', duration: 60, price: 40, category: 'Nails', image: '/services/gel-mani.jpg' } }),
    db.service.create({ data: { name: 'Spa Pedicure', description: 'Relaxing pedicure with exfoliation and massage', duration: 75, price: 55, category: 'Nails', image: '/services/pedi.jpg' } }),
    db.service.create({ data: { name: 'Deep Cleansing Facial', description: 'Purifying facial treatment for all skin types', duration: 60, price: 85, category: 'Skin', image: '/services/facial.jpg' } }),
    db.service.create({ data: { name: 'Swedish Massage', description: 'Full-body relaxation massage with essential oils', duration: 90, price: 110, category: 'Massage', image: '/services/massage.jpg' } }),
    db.service.create({ data: { name: 'Bridal Package', description: 'Complete bridal hair and makeup with trial session', duration: 180, price: 300, category: 'Package', image: '/services/bridal.jpg' } }),
    db.service.create({ data: { name: 'Beard Trim & Shape', description: 'Professional beard grooming and styling', duration: 30, price: 25, category: 'Hair', image: '/services/beard.jpg' } }),
  ]);

  // Create Staff
  const staff = await Promise.all([
    db.staff.create({ data: { name: 'Sophia Laurent', role: 'Senior Stylist & Colorist', bio: 'With over 12 years of experience, Sophia specializes in transformative color techniques and precision cuts. Trained at Vidal Sassoon Academy in London.', phone: '+1-555-0101', email: 'sophia@victoriabeautysalon.com' } }),
    db.staff.create({ data: { name: 'Marcus Chen', role: 'Creative Director', bio: 'Marcus brings 15 years of salon expertise and has worked with fashion brands including Vogue and Elle. Known for his editorial styling and balayage mastery.', phone: '+1-555-0102', email: 'marcus@victoriabeautysalon.com' } }),
    db.staff.create({ data: { name: 'Amara Johnson', role: 'Nail Artist', bio: 'Certified nail technician with a passion for creative nail art. Specializes in gel extensions and intricate hand-painted designs.', phone: '+1-555-0103', email: 'amara@victoriabeautysalon.com' } }),
    db.staff.create({ data: { name: 'Elena Rodriguez', role: 'Esthetician & Massage Therapist', bio: 'Licensed esthetician and massage therapist with 8 years of experience in luxury spas. Expert in facials, body treatments, and relaxation therapies.', phone: '+1-555-0104', email: 'elena@victoriabeautysalon.com' } }),
    db.staff.create({ data: { name: 'James Wright', role: 'Barber & Stylist', bio: 'Master barber specializing in men\'s grooming, classic cuts, and modern fades. 10 years of experience in high-end barbershops.', phone: '+1-555-0105', email: 'james@victoriabeautysalon.com' } }),
  ]);

  // Create Staff Availability (Mon-Sat, 9am-6pm for most)
  for (const s of staff) {
    const days = s.name === 'James Wright' ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6]; // James off on Sat
    for (const day of days) {
      await db.staffAvailability.create({
        data: {
          staffId: s.id,
          dayOfWeek: day,
          startTime: '09:00',
          endTime: s.name === 'Elena Rodriguez' ? '18:00' : '19:00',
        },
      });
    }
  }

  // Create sample customers
  const customers = await Promise.all([
    db.customer.create({ data: { name: 'Emma Thompson', phone: '+1-555-1001', email: 'emma@example.com' } }),
    db.customer.create({ data: { name: 'David Kim', phone: '+1-555-1002', email: 'david@example.com' } }),
    db.customer.create({ data: { name: 'Aisha Patel', phone: '+1-555-1003', email: 'aisha@example.com' } }),
  ]);

  // Create sample appointments
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(dayAfter.getDate() + 2);

  const formatDate = (d: Date) => d.toISOString().split('T')[0];

  const appts = [
    { customerId: customers[0].id, date: formatDate(tomorrow), time: '10:00', status: 'confirmed', price: 45 },
    { customerId: customers[1].id, date: formatDate(tomorrow), time: '14:00', status: 'confirmed', price: 120 },
    { customerId: customers[2].id, date: formatDate(dayAfter), time: '09:30', status: 'confirmed', price: 85 },
    { customerId: customers[0].id, date: formatDate(new Date(today.getTime() - 86400000)), time: '11:00', status: 'completed', price: 55 },
    { customerId: customers[1].id, date: formatDate(new Date(today.getTime() - 172800000)), time: '15:00', status: 'completed', price: 40 },
  { customerId: customers[2].id, date: formatDate(new Date(today.getTime() - 259200000)), time: '10:00', status: 'cancelled', price: 110 },
  ];

  for (const a of appts) {
    const staffIdx = Math.floor(Math.random() * staff.length);
    const svcIdx = Math.floor(Math.random() * services.length);
    const appt = await db.appointment.create({
      data: {
        customerId: a.customerId,
        date: a.date,
        time: a.time,
        status: a.status,
        totalPrice: a.price,
      },
    });
    await db.appointmentStaffService.create({
      data: {
        appointmentId: appt.id,
        serviceId: services[svcIdx].id,
        staffId: staff[staffIdx].id,
      },
    });
  }

  console.log('Seed completed successfully!');
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    void db.$disconnect();
  });
