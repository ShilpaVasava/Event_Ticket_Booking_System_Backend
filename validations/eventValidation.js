const yup = require("yup");

const createEventSchema = yup.object().shape({
  name: yup.string().required("Event name is required"),
  date: yup.date().required("Event date is required"),
  sections: yup
    .array()
    .of(
      yup.object().shape({
        name: yup.string().required("Section name is required"),
        rows: yup
          .array()
          .of(
            yup.object().shape({
              name: yup.string().required("Row name is required"),
              totalSeats: yup
                .number()
                .required("Total seats required")
                .min(1, "Total seats must be at least 1"),
            })
          )
          .required("Rows are required"),
      })
    )
    .required("Sections are required"),
});

const idSchema = yup.object({
  id: yup.string().required("Event ID is required."),
});

const purchaseSchema = yup.object().shape({
  section: yup.string().required("Section is required"),
  row: yup.string().required("Row is required"),
  quantity: yup
    .number()
    .required("Quantity is required")
    .min(1, "At least 1 ticket must be purchased"),
});

module.exports = {
  createEventSchema,
  idSchema,
  purchaseSchema,
};
