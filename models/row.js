"use strict";
module.exports = (sequelize, DataTypes) => {
  const Row = sequelize.define(
    "Row",
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      name: { type: DataTypes.STRING, allowNull: false },
      totalSeats: { type: DataTypes.INTEGER, allowNull: false },
      availableSeats: { type: DataTypes.INTEGER, allowNull: false },
      sectionId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "sections",
          key: "id",
        },
      },
      createdAt: { allowNull: false, type: DataTypes.DATE },
      updatedAt: { allowNull: false, type: DataTypes.DATE },
    },
    { tableName: "rows",
     timestamps: true
     }
  );

  Row.associate = function (models) {
    Row.belongsTo(models.Section, { foreignKey: "sectionId", as: "section" });
  };

  return Row;
};
