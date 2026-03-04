import QuestionDetail from "@/components/QuestionDetail";
import MainLayout from "@/layout/MainLayout";
import { useRouter } from "next/router";
import React from "react";

const index = () => {
    const router = useRouter()
    const {id } = router.query
  return (
    <MainLayout>
      <div>
        <QuestionDetail questionId={Array.isArray(id) ? id[0] : id} />
      </div>
    </MainLayout>
  );
};

export default index;
