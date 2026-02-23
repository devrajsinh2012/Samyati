// // src/components/BookingForm.js
// import React, { useState } from 'react';
// import { QRCodeCanvas } from 'qrcode.react'; // Correct import
// import './BookingForm.css'; // Import CSS

// const data = {
//   states: {
//     "Maharashtra": ["Mumbai", "Pune", "Nagpur"],
//     "Karnataka": ["Bangalore", "Mysore"],
//     "Delhi": ["New Delhi"],
//     "Bihar": ["Patna", "Gaya", "Bhagalpur"],
//     "Gujarat": ["Ahmedabad", "Surat", "Vadodara"],
//   },
//   museums: ["National Museum", "City Museum", "History Museum"], // Add more museums if needed
// };

// const BookingForm1 = () => {
//   const [formData, setFormData] = useState({
//     name: '',
//     age: '',
//     state: '',
//     city: '',
//     museum: '',
//   });

//   const [showTicket, setShowTicket] = useState(false); // State to control ticket visibility
//   const ticketPrice = 100; // Set a static price or adjust as needed

//   // Handle form input change
//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData({
//       ...formData,
//       [name]: value,
//     });
//   };

//   // Handle form submission
//   const handleSubmit = (e) => {
//     e.preventDefault();
//     setShowTicket(true); // Show ticket after form submission
//   };

//   // Get cities based on selected state
//   const cities = formData.state ? data.states[formData.state] : [];

//   return (
//     <div>
//       {!showTicket ? (
//         <form onSubmit={handleSubmit}>
//           <h2>Book Your Ticket</h2>

//           <div>
//             <label>Name:</label>
//             <input
//               type="text"
//               name="name"
//               value={formData.name}
//               onChange={handleChange}
//               required
//             />
//           </div>

//           <div>
//             <label>Age:</label>
//             <input
//               type="number"
//               name="age"
//               value={formData.age}
//               onChange={handleChange}
//               required
//               min="1"
//             />
//           </div>

//           <div>
//             <label>State:</label>
//             <select name="state" value={formData.state} onChange={handleChange} required>
//               <option value="">Select State</option>
//               {Object.keys(data.states).map((state) => (
//                 <option key={state} value={state}>
//                   {state}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div>
//             <label>City:</label>
//             <select name="city" value={formData.city} onChange={handleChange} required>
//               <option value="">Select City</option>
//               {cities.map((city) => (
//                 <option key={city} value={city}>
//                   {city}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div>
//             <label>Museum:</label>
//             <select name="museum" value={formData.museum} onChange={handleChange} required>
//               <option value="">Select Museum</option>
//               {data.museums.map((museum) => (
//                 <option key={museum} value={museum}>
//                   {museum}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <button type="submit">Book Ticket</button>
//         </form>
//       ) : (
//         <div className="ticket">
//           <h2>Ticket Confirmation</h2>
//           <p><strong>Name:</strong> {formData.name}</p>
//           <p><strong>Age:</strong> {formData.age}</p>
//           <p><strong>Museum:</strong> {formData.museum}</p>
//           <p><strong>Price:</strong> ₹{ticketPrice}</p>
//           <div className="qr-code">
//             <QRCodeCanvas
//               value={`Name: ${formData.name}, Age: ${formData.age}, Museum: ${formData.museum}, Price: ₹${ticketPrice}`}
//               size={150}
//             />
//           </div>
//           <button onClick={() => setShowTicket(false)}>Book Another Ticket</button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default BookingForm1;
import React, { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import './BookingForm.css';

// Replace the path with the actual path to your QR code image
import googlePayQRCode from '../../assets/images/gp.jpg'; // Adjust this import path accordingly

const data = {
  states: {
      "Andhra Pradesh": [
          "Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", 
          "Tirupati", "Rajahmundry", "Kakinada", "Anantapur", "Kadapa", "Chittoor"
      ],
      "Arunachal Pradesh": ["Itanagar", "Tawang", "Pasighat", "Ziro", "Bomdila"],
      "Assam": [
          "Guwahati", "Dibrugarh", "Silchar", "Tezpur", "Jorhat", 
          "Nagaon", "Tinsukia", "Sivasagar"
      ],
      "Bihar": [
          "Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", 
          "Darbhanga", "Begusarai", "Arrah", "Hajipur"
      ],
      "Chhattisgarh": [
          "Raipur", "Bhilai", "Bilaspur", "Korba", "Durg", 
          "Rajnandgaon", "Jagdalpur"
      ],
      "Goa": ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda"],
      "Gujarat": [
          "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", 
          "Jamnagar", "Junagadh", "Gandhinagar", "Anand", "Mehsana"
      ],
      "Haryana": [
          "Gurgaon", "Faridabad", "Panipat", "Ambala", "Yamunanagar", 
          "Hisar", "Rohtak", "Karnal", "Panchkula"
      ],
      "Himachal Pradesh": [
          "Shimla", "Manali", "Dharamshala", "Kullu", "Mandi", 
          "Solan", "Bilaspur"
      ],
      "Jharkhand": [
          "Ranchi", "Jamshedpur", "Dhanbad", "Bokaro Steel City", "Deoghar", 
          "Hazaribagh"
      ],
      "Karnataka": [
          "Bangalore", "Mysore", "Mangalore", "Hubli", "Belgaum", 
          "Davangere", "Bellary", "Shimoga", "Tumkur", "Udupi"
      ],
      "Kerala": [
          "Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", 
          "Kannur", "Palakkad", "Alappuzha"
      ],
      "Madhya Pradesh": [
          "Bhopal", "Indore", "Gwalior", "Jabalpur", "Ujjain", 
          "Sagar", "Ratlam", "Rewa", "Satna"
      ],
      "Maharashtra": [
          "Mumbai", "Pune", "Nagpur", "Nashik", "Thane", 
          "Aurangabad", "Solapur", "Amravati", "Kolhapur", "Navi Mumbai"
      ],
      "Manipur": ["Imphal", "Churachandpur", "Thoubal", "Ukhrul", "Bishnupur"],
      "Meghalaya": ["Shillong", "Tura", "Jowai", "Nongpoh"],
      "Mizoram": ["Aizawl", "Lunglei", "Champhai", "Serchhip"],
      "Nagaland": ["Kohima", "Dimapur", "Mokokchung", "Tuensang", "Wokha"],
      "Odisha": [
          "Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", 
          "Balasore", "Puri", "Jeypore"
      ],
      "Punjab": [
          "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", 
          "Mohali", "Hoshiarpur"
      ],
      "Rajasthan": [
          "Jaipur", "Jodhpur", "Udaipur", "Kota", "Bikaner", 
          "Ajmer", "Alwar", "Bharatpur"
      ],
      "Sikkim": ["Gangtok", "Namchi", "Gyalshing", "Mangan"],
      "Tamil Nadu": [
          "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", 
          "Erode", "Tirunelveli", "Vellore", "Thoothukudi"
      ],
      "Telangana": [
          "Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam", 
          "Mahbubnagar"
      ],
      "Tripura": ["Agartala", "Udaipur", "Dharmanagar", "Kailashahar"],
      "Uttar Pradesh": [
          "Lucknow", "Kanpur", "Varanasi", "Agra", "Meerut", 
          "Allahabad", "Bareilly", "Gorakhpur", "Aligarh"
      ],
      "Uttarakhand": ["Dehradun", "Haridwar", "Nainital", "Rishikesh", "Haldwani"],
      "West Bengal": [
          "Kolkata", "Asansol", "Siliguri", "Durgapur", "Howrah", 
          "Kharagpur", "Malda"
      ],
      "Delhi": ["New Delhi", "Dwarka", "Rohini", "Saket"],
      "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Udhampur"],
      "Ladakh": ["Leh", "Kargil"],
      "Lakshadweep": ["Kavaratti", "Agatti", "Amini"],
      "Puducherry": ["Pondicherry", "Karaikal", "Yanam", "Mahe"],
      "Andaman and Nicobar Islands": ["Port Blair", "Diglipur", "Havelock Island"],
      "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu", "Silvassa"]
  }
  
  ,
museums: ["National Museum", "City Museum", "History Museum"], // Add more museums if needed
};

const BookingForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    state: '',
    city: '',
    museum: '',
  });

  const [showPayment, setShowPayment] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const ticketPrice = 100; // Set a static price or adjust as needed

  // Handle form input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    setShowPayment(true); // Show payment screen
    setTimeout(() => {
      // Simulate a 1-minute delay before showing the ticket
      setShowPayment(false);
      setShowTicket(true);
    }, 60000); // 60000 milliseconds = 1 minute
  };

  // Get cities based on selected state
  const cities = formData.state ? data.states[formData.state] : [];

  return (
    <div>
      {!showTicket && !showPayment ? (
        <form onSubmit={handleSubmit}>
          <h2>Book Your Ticket</h2>

          <div>
            <label>Name:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Age:</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              required
              min="1"
            />
          </div>

          <div>
            <label>State:</label>
            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
              required
            >
              <option value="">Select State</option>
              {Object.keys(data.states).map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>City:</label>
            <select
              name="city"
              value={formData.city}
              onChange={handleChange}
              required
            >
              <option value="">Select City</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Museum:</label>
            <select
              name="museum"
              value={formData.museum}
              onChange={handleChange}
              required
            >
              <option value="">Select Museum</option>
              {data.museums.map((museum) => (
                <option key={museum} value={museum}>
                  {museum}
                </option>
              ))}
            </select>
          </div>

          <button type="submit">Proceed to Payment</button>
        </form>
      ) : showPayment ? (
        <div className="payment">
          <h2>Waiting for Payment Confirmation...</h2>
          <p style={{textAlign: "center" }}>Please scan the QR code below to complete your payment within the next 1 minute.</p>
          <img src={googlePayQRCode} alt="Google Pay QR Code" className="qr-code-image" />
        </div>
      ) : (
        <div className="ticket">
          <h2>Ticket Confirmation</h2>
          <p>
            <strong>Name:</strong> {formData.name}
          </p>
          <p>
            <strong>Age:</strong> {formData.age}
          </p>
          <p>
            <strong>Museum:</strong> {formData.museum}
          </p>
          <p>
            <strong>Price:</strong> ₹{ticketPrice}
          </p>
          <div className="qr-code">
            <QRCodeCanvas
              value={`Name: ${formData.name}, Age: ${formData.age}, Museum: ${formData.museum}, Price: ₹${ticketPrice}`}
              size={150}
            />
          </div>
          <button onClick={() => setShowTicket(false)}>Book Another Ticket</button>
        </div>
      )}
    </div>
  );
};

export default BookingForm;