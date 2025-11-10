const { sequelize, Event, Section, Row } = require("../models");
const { encrypt, decrypt } = require("../utils/helperFunction");

// Create Event
const {
  createEventSchema,
  idSchema,
  purchaseSchema,
} = require("../validations/eventValidation");

exports.createEvent = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const result = await createEventSchema.validate(req.body, {
      abortEarly: false,
    });

    const { name, date, sections } = result;

    const event = await Event.create({ name, date }, { transaction: t });

    const sectionsData = sections.map((sec) => ({
      name: sec.name,
      eventId: event.id,
    }));

    const createdSections = await Section.bulkCreate(sectionsData, {
      transaction: t,
      returning: true,
    });

    const rowsData = [];
    createdSections.forEach((section, index) => {
      const secRows = sections[index].rows.map((row) => ({
        name: row.name,
        totalSeats: row.totalSeats,
        availableSeats: row.totalSeats,
        sectionId: section.id,
      }));
      rowsData.push(...secRows);
    });

    await Row.bulkCreate(rowsData, { transaction: t });

    await t.commit();
    res
      .status(201)
      .json({ message: "Event created", eventId: encrypt(event.id) });
  } catch (err) {
    await t.rollback();
    if (err.name === "ValidationError") {
      return res.status(400).json({ errors: err.errors });
    }
    res.status(500).json({ error: err.message });
  }
};

// List Events
exports.listEvents = async (req, res) => {
  try {
    const events = await Event.findAll({ attributes: ["id", "name", "date"] });

    if (!events || events.length === 0) {
      return res.status(404).json({ message: "No events found." });
    }

    let eventsData = events.map((event) => ({
      id: encrypt(event.id),
      name: event.name,
      date: event.date,
    }));

    res.status(200).json(eventsData);
  } catch (err) {
    console.error("Error fetching events:", err);
    res.status(500).json({ error: err.message });
  }
};

// Check Availability
exports.checkAvailability = async (req, res) => {
  const { id } = req.params;
  try {
    await idSchema.validate({ id }, { abortEarly: false });

    const eventId = await decrypt(id);

    const eventExists = await Event.findByPk(eventId);
    if (!eventExists) {
      return res.status(404).json({ message: "Event not found." });
    }

    const sections = await Section.findAll({
      where: { eventId },
      include: [
        {
          model: Row,
          attributes: ["name", "totalSeats", "availableSeats"],
          as: "rows",
        },
      ],
    });

    if (!sections || sections.length === 0) {
      return res
        .status(404)
        .json({ message: "No sections found for this event." });
    }

    const sectionsData = JSON.parse(JSON.stringify(sections));
    const result = await sectionsData.map((section) => ({
      ...section,
      id: encrypt(section.id),
      rows: section.rows.map((row) => ({
        ...row,
        // id: encrypt(row.id),
      })),
    }));

    return res.status(200).json({
      eventId: encrypt(eventExists.id),
      eventName: eventExists.name,
      date: eventExists.date,
      sections: result,
    });
  } catch (error) {
    console.error("Error checking availability:", error);
    return res.status(500).json({
      message: "An error occurred while fetching availability.",
      error: error.message,
    });
  }
};

// Purchase Tickets
exports.purchaseTickets = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { section, row, quantity } = req.body;

    await idSchema.validate({ id }, { abortEarly: false });

    await purchaseSchema.validate(
      { section, row, quantity },
      { abortEarly: false }
    );

    const eventId = await decrypt(id);

    const event = await Event.findByPk(eventId, { transaction: t });
    if (!event) {
      await t.rollback();
      return res.status(404).json({ message: "Event not found" });
    }

    const sectionObj = await Section.findOne({
      where: { eventId, name: section },
      transaction: t,
    });
    if (!sectionObj) {
      await t.rollback();
      return res.status(400).json({ message: "Invalid section" });
    }

    const rowObj = await Row.findOne({
      where: { sectionId: sectionObj.id, name: row },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!rowObj) {
      await t.rollback();
      return res.status(400).json({ message: "Invalid row" });
    }

    if (rowObj.availableSeats < quantity) {
      await t.rollback();
      return res.status(400).json({ message: "Not enough seats available" });
    }

    rowObj.availableSeats -= quantity;
    await rowObj.save({ transaction: t });
    await t.commit();

    return res.status(200).json({
      message: "Purchase successfully",
      groupDiscount: quantity >= 4,
      eventId: encrypt(event.id),
      section: sectionObj.name,
      row: rowObj.name,
      quantity,
    });
  } catch (error) {
    await t.rollback();
    console.error("Error purchasing tickets:", error);
    return res.status(500).json({
      message: "An error occurred while purchasing tickets",
      error: error.message,
    });
  }
};
