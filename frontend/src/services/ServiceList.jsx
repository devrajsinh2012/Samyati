import React from "react";
import ServiceCard from "./ServiceCard";
import { Col } from "reactstrap";

import museum from "./../assets/images/museum2.png";
import heritage from "./../assets/images/heritage2.png";

const servicesData = [
  {
    imgUrl: museum,
    title: "Book Museum Tickets",
    desc: "Book museum tickets from our site in a quick and easy way.",
  },
  {
    imgUrl: heritage,
    title: "Book Heritage Site Tickets",
    desc: "Discover and book tickets to India's iconic heritage sites instantly.",
  },
];

const ServiceList = () => {
  return (
    <>
      {servicesData.map((item, index) => (
        <Col lg="3" md="6" sm="12" className="mb-4" key={index}>
          <ServiceCard item={item} />
        </Col>
      ))}
    </>
  );
};

export default ServiceList;
