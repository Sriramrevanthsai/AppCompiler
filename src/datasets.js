export const productPrompts = [
  {
    id: "crm-premium",
    prompt:
      "Build a CRM with login, contacts, dashboard, role-based access, and premium plan with payments. Admins can see analytics."
  },
  {
    id: "clinic-booking",
    prompt:
      "Create a clinic appointment system where patients book doctors, receptionists manage slots, doctors add notes, and admins see reports."
  },
  {
    id: "learning-platform",
    prompt:
      "Build an online course platform with instructors, students, lessons, quizzes, certificates, subscriptions, and an admin dashboard."
  },
  {
    id: "inventory-pos",
    prompt:
      "Make an inventory and point-of-sale app with products, suppliers, purchases, sales, stock alerts, cashiers, and manager analytics."
  },
  {
    id: "support-desk",
    prompt:
      "Build a helpdesk for tickets, customers, agents, SLA tracking, internal comments, file attachments, and supervisor reporting."
  },
  {
    id: "real-estate",
    prompt:
      "Create a real estate listing app with agents, properties, leads, saved searches, premium featured listings, and admin moderation."
  },
  {
    id: "fitness-studio",
    prompt:
      "Build a fitness studio app with members, trainers, classes, bookings, payments, attendance tracking, and owner dashboard."
  },
  {
    id: "restaurant-orders",
    prompt:
      "Make a restaurant ordering system with menu items, tables, kitchen queue, waiters, payments, coupons, and manager reports."
  },
  {
    id: "freelance-marketplace",
    prompt:
      "Build a freelance marketplace with clients, freelancers, projects, proposals, escrow payments, reviews, and dispute handling."
  },
  {
    id: "event-management",
    prompt:
      "Create an event management platform with organizers, attendees, tickets, check-in, sponsor pages, payments, and analytics."
  }
];

export const edgeCasePrompts = [
  {
    id: "vague-app",
    prompt: "Build me a useful business app."
  },
  {
    id: "conflicting-payments",
    prompt:
      "Build a free-only community app with no payments, but require paid premium memberships and invoices."
  },
  {
    id: "missing-roles",
    prompt:
      "Create a dashboard for products, orders, and refunds. People should use it but I do not know the roles yet."
  },
  {
    id: "analytics-no-admin",
    prompt:
      "Build analytics for sales and customers. Do not include admins. Only admins can export analytics."
  },
  {
    id: "chat-only",
    prompt: "I need chat."
  },
  {
    id: "healthcare-privacy",
    prompt:
      "Make a patient records app where anyone can view all medical notes, but also enforce privacy and doctor-only access."
  },
  {
    id: "marketplace-underspecified",
    prompt:
      "Build a marketplace with users buying things from other users, maybe subscriptions later, maybe not."
  },
  {
    id: "no-login-rbac",
    prompt:
      "Build a project tracker without login, but managers and members must have different permissions."
  },
  {
    id: "unknown-domain",
    prompt:
      "Build a compliance workspace for internal attestations, evidence collection, auditors, owners, exceptions, and renewal reminders."
  },
  {
    id: "midway-change",
    prompt:
      "Start with a task app for teams, then change it to include clients, invoices, paid plans, and admin analytics."
  }
];

export const evaluationDataset = [
  ...productPrompts.map((item) => ({ ...item, type: "product" })),
  ...edgeCasePrompts.map((item) => ({ ...item, type: "edge" }))
];
