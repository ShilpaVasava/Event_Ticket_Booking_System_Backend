"use strict";
module.exports = (sequelize, DataTypes) => {
  const Section = sequelize.define(
    "Section",
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      eventId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "events",
          key: "id",
        },
      },
      createdAt: {
        allowNull: false,
        type: DataTypes.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: DataTypes.DATE,
      },
    },
    { tableName: "sections",
     timestamps: true
     }
  );

  Section.associate = function (models) {
    Section.belongsTo(models.Event, { foreignKey: "eventId", as: "event" });
    Section.hasMany(models.Row, { foreignKey: "sectionId", as: "rows" });
  };

  return Section;
};
