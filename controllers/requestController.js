const requests = require("../models/requestModel");

// add request by user
exports.addRequestController = async (req, res) => {
  try {
    const {
      patientName, age, bloodGroup, hospital, description, bystander, contact,
      requestedBy  // Frontend sends this
    } = req.body;

    // ✅ FIX 1: Save BOTH fields for compatibility
    const userName = requestedBy;  // Frontend value: "John Doe" (with space)
    const username = req.payload.username;  // JWT value: "JohnDoe" (no space)

    const newRequest = new requests({
      userName,      // "John Doe" (matches frontend display)
      username,      // "JohnDoe" (matches JWT query)
      patientName,
      age: Number(age),
      bloodGroup,
      hospital,
      description,
      bystander,
      contact,
    });

    await newRequest.save();
    res.status(200).json({ message: "Blood request added successfully", request: newRequest });
  } catch (err) {
    console.error("ADD REQUEST ERROR:", err);
    res.status(500).json("Server error");
  }
};

// get requests
exports.getAllRequestsController = async (req, res) => {
  try {
    const allRequests = await requests.find().sort({ createdAt: -1 });
    res.status(200).json(allRequests);
  } catch (err) {
    console.error("GET REQUEST ERROR:", err);
    res.status(500).json("Server error");
  }
};

// GET requests of logged-in user
exports.getMyRequestsController = async (req, res) => {
  console.log(" PAYLOAD:", req.payload.username);
  
  try {
    const username = req.payload.username;
    
    // ✅ TRY BOTH: username (exact) AND userName (normalized)
    let myRequests = await requests.find({ username });
    console.log("🔍 BY username:", myRequests.length);
    
    if (myRequests.length === 0) {
      myRequests = await requests.find({ userName: username });
      console.log("🔍 BY userName:", myRequests.length);
    }
    
    res.status(200).json(myRequests);
  } catch (err) {
    console.error("GET MY REQUESTS ERROR:", err);
    res.status(500).json("Server error");
  }
};

// DELETE request by user
exports.deleteRequestController = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, role } = req.payload;

    let deleted;

    if (role === "admin") {
      // ADMIN: delete any request
      deleted = await requests.findByIdAndDelete(id);
    } else {
  // USER: Try exact username first, then fallback to userName
  let deleted = await requests.findOneAndDelete({ _id: id, username });
  if (!deleted) {
    deleted = await requests.findOneAndDelete({ _id: id, userName: username });
  }
}

    res.status(200).json("Request deleted successfully");
  } catch (err) {
    console.error("DELETE REQUEST ERROR:", err);
    res.status(500).json("Server error");
  }
};


// delete request by admin
exports.deleteRequestByAdminController = async (req, res) => {
  console.log("🔥 ADMIN DELETE DEBUG:");
  console.log("1. ID:", req.params.id);
  
  try {
    // CHECK IF ID EXISTS
    const exists = await requests.findById(req.params.id);
    console.log("2. REQUEST EXISTS?", exists ? "YES" : "NO");
    
    if (!exists) {
      console.log("❌ NO REQUEST WITH THIS ID - CHECK DB!");
      return res.status(404).json("Request not found");
    }
    
    const deletedRequest = await requests.findByIdAndDelete(req.params.id);
    console.log("3. DELETED:", deletedRequest ? "SUCCESS" : "FAILED");
    
    res.status(200).json("Request deleted successfully");
  } catch (err) {
    console.error("ERROR:", err);
    res.status(500).json("Server error");
  }
};
