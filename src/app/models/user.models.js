import bcrypt from "bcrypt";

export default (sequelize, DataTypes) => {
  const User = sequelize.define("User", {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM("superadmin", "FTP", "citymanager", "supervisor"),
      allowNull: false,
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  });

  // pass hashing before saving 
  User.addHook("beforeSave", async (user) => {
    if (user.password && user.changed("password")) { 
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    }
  });
  // Pass Comparison 
  User.prototype.comparePass = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password)
  };

  return User;
};
