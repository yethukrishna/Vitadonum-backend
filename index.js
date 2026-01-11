require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./dBConnection");

const app = express();

app.use(cors());
app.use(express.json());

app.use('/upload',express.static("./uploads"))

connectDB();

app.use("/api", require("./routes/routes"));

app.get("/", (req, res) => {
  res.send("VitaDonum Backend Running");
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
