import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Hourglass, ArrowLeft } from 'lucide-react';
import './ComingSoon.scss';

interface ComingSoonProps {
  title: string;
}

const ComingSoon: React.FC<ComingSoonProps> = ({ title }) => {
  return (
    <div className="coming-soon">
      <div className="coming-soon__icon">
        <Hourglass aria-hidden="true" />
      </div>
      <h1>{title}</h1>
      <p>
        This module is being crafted among the stars <Sparkles size={16} aria-hidden="true" /> — check back soon!
      </p>
      <Link to="/dashboard" className="coming-soon__btn">
        <ArrowLeft size={18} aria-hidden="true" /> Back to Dashboard
      </Link>
    </div>
  );
};

export default ComingSoon;
