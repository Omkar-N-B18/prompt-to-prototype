CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read their own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Emails that become administrators once they confirm their account. Server-only.
CREATE TABLE public.admin_emails (
  email text PRIMARY KEY
);
GRANT ALL ON public.admin_emails TO service_role;
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  college text NOT NULL DEFAULT '',
  department text NOT NULL DEFAULT '',
  year text NOT NULL DEFAULT '',
  cgpa numeric(4,2) NOT NULL DEFAULT 0 CHECK (cgpa >= 0 AND cgpa <= 10),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read their own profile, admins read all" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins update profiles" ON public.profiles
  FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.careers (
  id text PRIMARY KEY,
  title text NOT NULL,
  icon text NOT NULL DEFAULT 'code',
  category text NOT NULL DEFAULT 'Technology',
  summary text NOT NULL DEFAULT '',
  salary text NOT NULL DEFAULT '',
  qualifications text[] NOT NULL DEFAULT '{}',
  skills text[] NOT NULL DEFAULT '{}',
  opportunities text[] NOT NULL DEFAULT '{}',
  roadmap jsonb NOT NULL DEFAULT '[]'::jsonb,
  course_categories text[] NOT NULL DEFAULT '{}',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.careers TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.careers TO authenticated;
GRANT ALL ON public.careers TO service_role;
ALTER TABLE public.careers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors read careers" ON public.careers FOR SELECT TO anon USING (true);
CREATE POLICY "Signed-in users read careers" ON public.careers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins add careers" ON public.careers FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins edit careers" ON public.careers FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins delete careers" ON public.careers FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.courses (
  id text PRIMARY KEY,
  title text NOT NULL,
  provider text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Programming',
  level text NOT NULL DEFAULT 'Beginner',
  duration text NOT NULL DEFAULT '',
  certificate boolean NOT NULL DEFAULT false,
  description text NOT NULL DEFAULT '',
  url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.courses TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.courses TO authenticated;
GRANT ALL ON public.courses TO service_role;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors read courses" ON public.courses FOR SELECT TO anon USING (true);
CREATE POLICY "Signed-in users read courses" ON public.courses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins add courses" ON public.courses FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins edit courses" ON public.courses FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins delete courses" ON public.courses FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.course_progress (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  percent integer NOT NULL DEFAULT 0 CHECK (percent >= 0 AND percent <= 100),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id)
);
CREATE INDEX course_progress_course_id_idx ON public.course_progress (course_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.course_progress TO authenticated;
GRANT ALL ON public.course_progress TO service_role;
ALTER TABLE public.course_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read their progress" ON public.course_progress FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Students add their progress" ON public.course_progress FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Students update their progress" ON public.course_progress FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Students remove their progress" ON public.course_progress FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE TABLE public.course_views (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  viewed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id)
);
CREATE INDEX course_views_course_id_idx ON public.course_views (course_id);
CREATE INDEX course_views_user_recent_idx ON public.course_views (user_id, viewed_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.course_views TO authenticated;
GRANT ALL ON public.course_views TO service_role;
ALTER TABLE public.course_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read their views" ON public.course_views FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Students add their views" ON public.course_views FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Students update their views" ON public.course_views FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Students remove their views" ON public.course_views FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE TABLE public.assessment_results (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  result jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assessment_results TO authenticated;
GRANT ALL ON public.assessment_results TO service_role;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read their result" ON public.assessment_results FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Students save their result" ON public.assessment_results FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Students update their result" ON public.assessment_results FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Students clear their result" ON public.assessment_results FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE roles && ARRAY['public', 'anon']::name[] AND concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\(') THEN
    RAISE EXCEPTION 'a policy that calls has_role still applies to anon';
  END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Create the student's profile from the registration form when they sign up.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, college, department, year)
  VALUES (
    NEW.id,
    left(coalesce(NEW.raw_user_meta_data ->> 'name', ''), 120),
    coalesce(NEW.email, ''),
    left(coalesce(NEW.raw_user_meta_data ->> 'college', ''), 160),
    left(coalesce(NEW.raw_user_meta_data ->> 'department', ''), 120),
    left(coalesce(NEW.raw_user_meta_data ->> 'year', ''), 40)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Make a listed email an administrator, but only once the address is confirmed.
CREATE OR REPLACE FUNCTION public.grant_admin_if_listed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL
     AND EXISTS (SELECT 1 FROM public.admin_emails WHERE lower(email) = lower(NEW.email)) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.grant_admin_if_listed() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_confirmed
  AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.grant_admin_if_listed();

INSERT INTO public.careers (id, title, icon, category, summary, salary, qualifications, skills, opportunities, roadmap, course_categories, sort_order) VALUES
  ('software-developer', 'Software Developer', 'code', 'Technology', 'Design, build and maintain the applications people and businesses rely on every day.', '₹4–12 LPA', ARRAY['BE/BTech in CSE, IT or a related branch, or BCA/MCA', 'BSc Computer Science with strong project work', 'Self-taught route is possible with a solid project portfolio'], ARRAY['Data structures & algorithms', 'Java, Python or C++', 'Git & version control', 'SQL databases', 'System design basics', 'Problem solving'], ARRAY['Software Engineer at product companies', 'Backend or full-stack developer', 'Mobile app developer', 'Developer at IT services firms and startups', 'Technical lead after 5–7 years'], '[{"title":"Learn one language well","duration":"Months 0–3","detail":"Pick Python, Java or C++ and get comfortable with loops, functions and object-oriented basics."},{"title":"Master data structures & algorithms","duration":"Months 3–8","detail":"Practise arrays, trees, graphs and dynamic programming on coding platforms."},{"title":"Build three real projects","duration":"Months 8–12","detail":"Create apps with a database and deploy them. Keep the code on GitHub."},{"title":"Intern and prepare for interviews","duration":"Year 2 onwards","detail":"Apply for internships, contribute to open source and practise mock interviews."}]'::jsonb, ARRAY['Programming', 'Web Development'], 1),
  ('data-scientist', 'Data Scientist', 'chart', 'Technology', 'Turn raw data into insights and predictions that guide business and research decisions.', '₹6–14 LPA', ARRAY['BE/BTech, BSc or MSc in Computer Science, Statistics or Mathematics', 'A master''s degree or PG diploma in data science helps for senior roles', 'A portfolio of analysis projects on real datasets'], ARRAY['Python & pandas', 'Statistics & probability', 'SQL', 'Data visualisation', 'Machine learning basics', 'Storytelling with data'], ARRAY['Data Analyst and Data Scientist roles', 'Business intelligence analyst', 'Analytics roles in finance, healthcare and e-commerce', 'Research analyst at think tanks and labs', 'Analytics manager with experience'], '[{"title":"Build maths and Python foundations","duration":"Months 0–4","detail":"Revise statistics, probability and linear algebra alongside Python."},{"title":"Learn data handling","duration":"Months 4–7","detail":"Work with SQL, pandas and charts to clean and explore datasets."},{"title":"Study machine learning","duration":"Months 7–12","detail":"Learn regression, classification and model evaluation with scikit-learn."},{"title":"Publish projects and compete","duration":"Year 2 onwards","detail":"Share notebooks, join Kaggle competitions and apply for analyst internships."}]'::jsonb, ARRAY['Data Science', 'AI'], 2),
  ('ai-ml-engineer', 'AI/ML Engineer', 'brain', 'Technology', 'Build and deploy machine learning models that power search, recommendations and assistants.', '₹7–18 LPA', ARRAY['BE/BTech in CSE, AI & DS or a related branch', 'MTech or MS in AI/ML is valued for research roles', 'Strong maths background and published projects'], ARRAY['Python', 'Linear algebra & calculus', 'Deep learning (PyTorch or TensorFlow)', 'Model deployment (MLOps)', 'Natural language processing', 'Reading research papers'], ARRAY['Machine Learning Engineer', 'Computer vision or NLP engineer', 'Applied scientist at research labs', 'AI product engineer at startups', 'Research roles after higher studies'], '[{"title":"Strengthen maths and Python","duration":"Months 0–4","detail":"Focus on linear algebra, calculus, probability and NumPy."},{"title":"Learn classic machine learning","duration":"Months 4–8","detail":"Understand supervised and unsupervised learning end to end."},{"title":"Go deep into neural networks","duration":"Months 8–14","detail":"Train models for vision and language, and learn to fine-tune them."},{"title":"Ship models to production","duration":"Year 2 onwards","detail":"Deploy models as services, track experiments and build a specialised portfolio."}]'::jsonb, ARRAY['AI', 'Data Science'], 3),
  ('web-developer', 'Web Developer', 'globe', 'Technology', 'Create fast, accessible websites and web apps, from the interface to the server behind it.', '₹3–9 LPA', ARRAY['Any degree with strong web projects; BCA, BSc CS or BTech preferred', 'Recognised certifications or bootcamps are accepted by many employers', 'A live portfolio website'], ARRAY['HTML, CSS & JavaScript', 'React or another modern framework', 'Responsive design', 'REST APIs', 'Node.js basics', 'Accessibility'], ARRAY['Frontend developer', 'Full-stack developer', 'UI engineer at product companies', 'Freelance web developer', 'WordPress or e-commerce specialist'], '[{"title":"Learn the building blocks","duration":"Months 0–3","detail":"Get fluent in HTML, CSS and JavaScript by cloning simple pages."},{"title":"Pick up a framework","duration":"Months 3–6","detail":"Learn React, components and state, and build interactive pages."},{"title":"Add a backend","duration":"Months 6–10","detail":"Build APIs with Node.js, connect a database and add sign-in."},{"title":"Launch a portfolio and freelance","duration":"Month 10 onwards","detail":"Publish projects, take small client work and apply for developer roles."}]'::jsonb, ARRAY['Web Development', 'Programming'], 4),
  ('cybersecurity-analyst', 'Cybersecurity Analyst', 'shield', 'Technology', 'Protect systems, networks and data by finding weaknesses before attackers do.', '₹4–10 LPA', ARRAY['BE/BTech or BSc in CS, IT or Cybersecurity', 'Certifications such as CompTIA Security+ or CEH add weight', 'Hands-on lab practice and capture-the-flag experience'], ARRAY['Networking fundamentals', 'Linux', 'Threat detection & incident response', 'Vulnerability assessment', 'Scripting (Python or Bash)', 'Security tools (Wireshark, Burp Suite)'], ARRAY['Security Operations Centre (SOC) analyst', 'Penetration tester', 'Security consultant', 'Cyber roles in banks and government agencies', 'Security architect with experience'], '[{"title":"Understand networks and operating systems","duration":"Months 0–4","detail":"Learn TCP/IP, DNS, Linux commands and how systems talk to each other."},{"title":"Learn security fundamentals","duration":"Months 4–8","detail":"Study common attacks, cryptography basics and defensive controls."},{"title":"Practise in labs","duration":"Months 8–12","detail":"Solve hands-on rooms and capture-the-flag challenges every week."},{"title":"Certify and specialise","duration":"Year 2 onwards","detail":"Earn an entry certification and choose defence, testing or cloud security."}]'::jsonb, ARRAY['Cybersecurity'], 5),
  ('cloud-engineer', 'Cloud Engineer', 'cloud', 'Technology', 'Design and run the cloud infrastructure that keeps modern applications online at scale.', '₹5–13 LPA', ARRAY['BE/BTech in CSE, IT or ECE, or BCA/MCA', 'Cloud certifications from AWS, Azure or Google Cloud', 'Projects that deploy and monitor real applications'], ARRAY['Linux & networking', 'AWS, Azure or Google Cloud', 'Docker & Kubernetes', 'Infrastructure as code', 'CI/CD pipelines', 'Monitoring & reliability'], ARRAY['Cloud or DevOps engineer', 'Site reliability engineer', 'Cloud support associate', 'Platform engineer', 'Cloud architect with experience'], '[{"title":"Learn Linux and networking","duration":"Months 0–3","detail":"Get comfortable with the command line, servers and basic networking."},{"title":"Start with one cloud provider","duration":"Months 3–7","detail":"Learn compute, storage and databases, and aim for a foundation certification."},{"title":"Automate everything","duration":"Months 7–12","detail":"Use containers, pipelines and infrastructure as code to deploy projects."},{"title":"Run production-style systems","duration":"Year 2 onwards","detail":"Add monitoring, scaling and cost control, then apply for cloud roles."}]'::jsonb, ARRAY['Programming', 'Cybersecurity'], 6),
  ('government-jobs', 'Government Jobs', 'landmark', 'Public Sector', 'Serve the public through civil services, public sector companies, banks and research bodies.', 'Pay as per government pay scales', ARRAY['A bachelor''s degree in any discipline for most exams (UPSC, SSC CGL, banking)', 'BE/BTech with a valid GATE score for many public sector companies', 'Age limits and attempts vary by exam and category'], ARRAY['General studies & current affairs', 'Quantitative aptitude', 'Logical reasoning', 'English and regional language', 'Answer writing', 'Consistency and time management'], ARRAY['Civil services through UPSC and state commissions', 'Engineers in public sector companies through GATE', 'Probationary officer and clerk roles in banks', 'Central government posts through SSC', 'Technical roles in railways, ISRO and DRDO'], '[{"title":"Choose your exam","duration":"Month 0–1","detail":"Compare eligibility, syllabus and pattern, then commit to one or two exams."},{"title":"Build strong basics","duration":"Months 1–6","detail":"Cover school-level textbooks, core subjects and daily current affairs."},{"title":"Practise with mock tests","duration":"Months 6–12","detail":"Solve previous papers, take timed mocks and review every mistake."},{"title":"Attempt, review and repeat","duration":"Year 2 onwards","detail":"Sit the exam, prepare for interviews and refine your plan for the next attempt."}]'::jsonb, '{}'::text[], 7),
  ('entrepreneurship', 'Entrepreneurship', 'rocket', 'Business', 'Spot a real problem, build a solution and grow it into a business of your own.', 'Varies with the venture', ARRAY['No fixed degree is required; any stream can start a venture', 'An MBA or incubator programme helps with networks and funding', 'Experience from projects, clubs or early jobs'], ARRAY['Problem finding', 'Communication & sales', 'Basic finance', 'Product thinking', 'Leadership', 'Resilience'], ARRAY['Founder or co-founder of a startup', 'Early employee at a growing startup', 'Family business expansion', 'Freelance or agency owner', 'Product manager roles later on'], '[{"title":"Find a problem worth solving","duration":"Months 0–2","detail":"Talk to at least twenty people who face the problem and note what they do today."},{"title":"Build a simple first version","duration":"Months 2–5","detail":"Create the smallest product that solves the problem and put it in front of users."},{"title":"Get your first paying customers","duration":"Months 5–9","detail":"Test pricing, learn to sell and improve the product from feedback."},{"title":"Seek support and scale","duration":"Month 9 onwards","detail":"Apply to college incubators and startup schemes, and build a small team."}]'::jsonb, ARRAY['Web Development'], 8);

INSERT INTO public.courses (id, title, provider, category, level, duration, certificate, description, url, sort_order) VALUES
  ('cs50x', 'CS50: Introduction to Computer Science', 'Harvard University', 'Programming', 'Beginner', 'About 12 weeks', true, 'A broad first course in computer science covering C, Python, SQL and web basics.', 'https://cs50.harvard.edu/x/', 1),
  ('py4e', 'Python for Everybody', 'Dr. Charles Severance', 'Programming', 'Beginner', 'About 8 weeks', false, 'Learn Python from scratch with short lessons and plenty of practice exercises.', 'https://www.py4e.com/', 2),
  ('nptel-dsa', 'Programming, Data Structures and Algorithms', 'NPTEL', 'Programming', 'Intermediate', '8–12 weeks', true, 'University-style lectures on core data structures and algorithms from IIT faculty.', 'https://nptel.ac.in/', 3),
  ('ml-specialization', 'Machine Learning Specialization', 'DeepLearning.AI on Coursera', 'AI', 'Beginner', 'About 10 weeks', true, 'The foundations of machine learning: regression, classification and neural networks.', 'https://www.coursera.org/specializations/machine-learning-introduction', 4),
  ('fastai', 'Practical Deep Learning for Coders', 'fast.ai', 'AI', 'Intermediate', 'About 9 weeks', false, 'A hands-on course that gets you training real deep learning models early.', 'https://course.fast.ai/', 5),
  ('google-ml-crash', 'Machine Learning Crash Course', 'Google', 'AI', 'Beginner', 'About 15 hours', false, 'A fast, practical introduction to machine learning with interactive exercises.', 'https://developers.google.com/machine-learning/crash-course', 6),
  ('fcc-responsive', 'Responsive Web Design', 'freeCodeCamp', 'Web Development', 'Beginner', 'About 300 hours', true, 'Build projects with HTML and CSS while learning layouts that work on any screen.', 'https://www.freecodecamp.org/learn', 7),
  ('odin', 'Full Stack JavaScript Path', 'The Odin Project', 'Web Development', 'Intermediate', 'Self-paced', false, 'A project-based route from the basics to full-stack apps with React and Node.js.', 'https://www.theodinproject.com/', 8),
  ('mdn-learn', 'Learn Web Development', 'MDN Web Docs', 'Web Development', 'Beginner', 'Self-paced', false, 'Clear, trusted guides to HTML, CSS and JavaScript from the makers of Firefox.', 'https://developer.mozilla.org/en-US/docs/Learn', 9),
  ('ibm-ds', 'IBM Data Science Professional Certificate', 'IBM on Coursera', 'Data Science', 'Beginner', 'About 4 months', true, 'Python, SQL, data analysis and machine learning with a final capstone project.', 'https://www.coursera.org/professional-certificates/ibm-data-science', 10),
  ('kaggle-learn', 'Kaggle Learn Micro-courses', 'Kaggle', 'Data Science', 'Beginner', '3–5 hours each', true, 'Short, practical lessons on pandas, data visualisation, SQL and more.', 'https://www.kaggle.com/learn', 11),
  ('google-cyber', 'Google Cybersecurity Certificate', 'Google on Coursera', 'Cybersecurity', 'Beginner', 'About 6 months', true, 'Entry-level security skills including Linux, SQL, Python and incident response.', 'https://www.coursera.org/professional-certificates/google-cybersecurity', 12),
  ('netacad-cyber', 'Introduction to Cybersecurity', 'Cisco Networking Academy', 'Cybersecurity', 'Beginner', 'About 6 hours', true, 'A gentle overview of threats, attacks and how to stay safe online.', 'https://www.netacad.com/', 13),
  ('tryhackme', 'Hands-on Security Learning Paths', 'TryHackMe', 'Cybersecurity', 'Intermediate', 'Self-paced', true, 'Learn by doing in browser-based labs that cover defence and ethical hacking.', 'https://tryhackme.com/', 14);

