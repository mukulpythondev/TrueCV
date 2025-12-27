import { useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Code, 
  Award,
  Link as LinkIcon,
  Edit2,
  Check,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

// Skill badge component
const SkillBadge = ({ skill, onRemove, editable }) => (
  <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
    {skill}
    {editable && onRemove && (
      <button 
        onClick={() => onRemove(skill)}
        className="ml-1 text-blue-400 hover:text-blue-600"
      >
        <X className="w-3 h-3" />
      </button>
    )}
  </span>
);

// Section header component
const SectionHeader = ({ icon: Icon, title, count, isExpanded, onToggle }) => (
  <button 
    onClick={onToggle}
    className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
  >
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
        <Icon className="w-5 h-5 text-gray-600" />
      </div>
      <span className="font-semibold text-gray-900">{title}</span>
      {count !== undefined && (
        <span className="px-2 py-0.5 bg-blue-100 text-blue-600 rounded-full text-xs font-medium">
          {count}
        </span>
      )}
    </div>
    {isExpanded ? (
      <ChevronUp className="w-5 h-5 text-gray-400" />
    ) : (
      <ChevronDown className="w-5 h-5 text-gray-400" />
    )}
  </button>
);

// Personal Info Card
export const PersonalInfoCard = ({ data, editable = false }) => {
  const [expanded, setExpanded] = useState(true);
  
  if (!data) return null;
  
  const infoItems = [
    { icon: Mail, value: data.email, label: 'Email' },
    { icon: Phone, value: data.phone, label: 'Phone' },
    { icon: MapPin, value: data.location, label: 'Location' },
    { icon: LinkIcon, value: data.linkedinUrl, label: 'LinkedIn', isLink: true },
    { icon: Code, value: data.githubUrl, label: 'GitHub', isLink: true },
  ].filter(item => item.value);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <SectionHeader 
        icon={User} 
        title={data.name || 'Personal Information'} 
        isExpanded={expanded}
        onToggle={() => setExpanded(!expanded)}
      />
      
      {expanded && (
        <div className="p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            {infoItems.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <item.icon className="w-4 h-4 text-gray-400" />
                {item.isLink ? (
                  <a 
                    href={item.value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm truncate"
                  >
                    {item.value}
                  </a>
                ) : (
                  <span className="text-gray-700 text-sm">{item.value}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Skills Card
export const SkillsCard = ({ data, editable = false }) => {
  const [expanded, setExpanded] = useState(true);
  
  if (!data) return null;
  
  const totalSkills = (data.technical?.length || 0) + (data.soft?.length || 0);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <SectionHeader 
        icon={Code} 
        title="Skills" 
        count={totalSkills}
        isExpanded={expanded}
        onToggle={() => setExpanded(!expanded)}
      />
      
      {expanded && (
        <div className="p-6 space-y-6">
          {data.technical?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-3">Technical Skills</h4>
              <div className="flex flex-wrap gap-2">
                {data.technical.map((skill, index) => (
                  <SkillBadge key={index} skill={skill} editable={editable} />
                ))}
              </div>
            </div>
          )}
          
          {data.soft?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-3">Soft Skills</h4>
              <div className="flex flex-wrap gap-2">
                {data.soft.map((skill, index) => (
                  <span key={index} className="px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg text-sm font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {data.languages?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-3">Languages</h4>
              <div className="flex flex-wrap gap-2">
                {data.languages.map((lang, index) => (
                  <span key={index} className="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm font-medium">
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Experience Card
export const ExperienceCard = ({ data, editable = false }) => {
  const [expanded, setExpanded] = useState(true);
  
  if (!data || data.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <SectionHeader 
        icon={Briefcase} 
        title="Work Experience" 
        count={data.length}
        isExpanded={expanded}
        onToggle={() => setExpanded(!expanded)}
      />
      
      {expanded && (
        <div className="p-6">
          <div className="space-y-6">
            {data.map((exp, index) => (
              <div key={index} className={`${index > 0 ? 'pt-6 border-t border-gray-100' : ''}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900">{exp.role}</h4>
                    <p className="text-blue-600 font-medium">{exp.company}</p>
                  </div>
                  <span className="text-sm text-gray-500 whitespace-nowrap">
                    {exp.startDate} - {exp.endDate || 'Present'}
                  </span>
                </div>
                
                {exp.location && (
                  <p className="text-sm text-gray-500 mb-3">{exp.location}</p>
                )}
                
                {exp.responsibilities?.length > 0 && (
                  <ul className="space-y-2 mt-3">
                    {exp.responsibilities.map((resp, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0"></span>
                        {resp}
                      </li>
                    ))}
                  </ul>
                )}
                
                {exp.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {exp.technologies.map((tech, idx) => (
                      <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Education Card
export const EducationCard = ({ data, editable = false }) => {
  const [expanded, setExpanded] = useState(true);
  
  if (!data || data.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <SectionHeader 
        icon={GraduationCap} 
        title="Education" 
        count={data.length}
        isExpanded={expanded}
        onToggle={() => setExpanded(!expanded)}
      />
      
      {expanded && (
        <div className="p-6">
          <div className="space-y-4">
            {data.map((edu, index) => (
              <div key={index} className={`${index > 0 ? 'pt-4 border-t border-gray-100' : ''}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">{edu.degree}</h4>
                    <p className="text-blue-600">{edu.institution}</p>
                    {edu.field && <p className="text-sm text-gray-500">{edu.field}</p>}
                  </div>
                  <span className="text-sm text-gray-500">{edu.year}</span>
                </div>
                {edu.gpa && (
                  <p className="text-sm text-gray-500 mt-1">GPA: {edu.gpa}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Projects Card
export const ProjectsCard = ({ data, editable = false }) => {
  const [expanded, setExpanded] = useState(true);
  
  if (!data || data.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <SectionHeader 
        icon={Code} 
        title="Projects" 
        count={data.length}
        isExpanded={expanded}
        onToggle={() => setExpanded(!expanded)}
      />
      
      {expanded && (
        <div className="p-6">
          <div className="grid gap-4">
            {data.map((project, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">{project.name}</h4>
                  {project.url && (
                    <a 
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      View Project
                    </a>
                  )}
                </div>
                
                {project.description && (
                  <p className="text-sm text-gray-600 mb-3">{project.description}</p>
                )}
                
                {project.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies.map((tech, idx) => (
                      <span key={idx} className="px-2 py-1 bg-white text-gray-600 rounded text-xs border border-gray-200">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Certifications Card
export const CertificationsCard = ({ data, editable = false }) => {
  const [expanded, setExpanded] = useState(true);
  
  if (!data || data.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <SectionHeader 
        icon={Award} 
        title="Certifications" 
        count={data.length}
        isExpanded={expanded}
        onToggle={() => setExpanded(!expanded)}
      />
      
      {expanded && (
        <div className="p-6">
          <div className="space-y-3">
            {data.map((cert, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <h4 className="font-medium text-gray-900">{cert.name}</h4>
                  <p className="text-sm text-gray-500">{cert.issuer}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm text-gray-500">{cert.date}</span>
                  {cert.url && (
                    <a 
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-blue-600 hover:underline text-xs mt-1"
                    >
                      Verify
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Main export - All cards combined
const ParsedResumeCards = ({ data, editable = false }) => {
  if (!data) return null;

  return (
    <div className="space-y-4">
      <PersonalInfoCard data={data.personalInfo} editable={editable} />
      <SkillsCard data={data.skills} editable={editable} />
      <ExperienceCard data={data.experience} editable={editable} />
      <EducationCard data={data.education} editable={editable} />
      <ProjectsCard data={data.projects} editable={editable} />
      <CertificationsCard data={data.certifications} editable={editable} />
    </div>
  );
};

export default ParsedResumeCards;
