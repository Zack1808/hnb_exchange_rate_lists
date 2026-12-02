import React from "react";

import Button from "../components/common/Button";
import { ROUTES } from "../utils/routes";

const PageNotFound: React.FC = () => {
  return (
    <div className="min-h-[80dvh] w-full px-5 py-16 text-center flex items-center justify-center flex-col gap-3">
      <title>Stranica nije pronađena | HNB tečajne liste</title>
      <p className="text-9xl font-bold text-red-600" aria-hidden="true">
        404
      </p>
      <h1 className="text-3xl font-bold text-red-600">
        Stranica nije pronađena
      </h1>
      <p className="text-lg text-gray-800 mt-10 mb-5">
        Provjerite jeste li ispravno unijeli adresu ili se vratite na početnu
        stranicu HNB-a.
      </p>
      <Button to={ROUTES.home} variant="primary">
        Povratak na početnu
      </Button>
    </div>
  );
};

export default PageNotFound;
