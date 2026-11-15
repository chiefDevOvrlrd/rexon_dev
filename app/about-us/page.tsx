"use client";

import { useRef } from "react";
import { motion, useInView } from "motion/react";
import Image from "next/image";
import styles from "./page.module.scss";
import Footer from "@/components/footer/Footer";

//types
type Profile = {
    profileImage: string,
    name: string,
    role: string,
    bio: string,

}

type ProfileCardProps = Profile & { custom?: number };

//animation variants
const textVariant = {
    hidden: { opacity: 0, y: 50 },
    visible: (i: number) => ({ 
        opacity: 1, y: 0, 
        transition: { 
            duration: 0.5, 
            delay: i * 0.3, 
        } 
    }), 
}

//components
const ProfileCard = ({profileImage, name, role, bio, custom = 0 }: ProfileCardProps) => {
    return (
        <motion.div className={styles.profileCard}
            variants={textVariant} custom={custom}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
        >
            <div className={styles.profileCard__picture}>
                <Image
                    src={profileImage}
                    alt={name}
                    width={400}
                    height={400}
                />
                <div className={styles.profileCard__info}>
                    <h3>{name}</h3>
                    <p className={styles.role}>{role}</p>
                    <p className={styles.bio}>{bio}</p>
                </div>
            </div>
        </motion.div>
    )
}

//main component
const AboutUs = () => {
    const headerRef = useRef<HTMLDivElement|null>(null)

    const headerRefIsInView = useInView(headerRef, {amount: "some", once: true})
    return(
        <motion.div
            className={styles.aboutUs}
        >
            <div className={styles.aboutUs__header} ref={headerRef}>
                <div className={styles.aboutUs__header__image}>
                    {headerRefIsInView && (
                        <Image
                            src="/company-animate.svg"
                            alt="rexon members"
                            width={700}
                            height={700}
                            priority
                        />
                    )}
                </div>
                <motion.div 
                    className={styles.aboutUs__header__text}
                    initial={{ opacity: 0, x: 30 }}
                    animate={headerRefIsInView? { opacity: 1, x: 0 } : {opacity: 0, x: 30}}
                    transition={{ duration: 0.8, delay: 1.5 }}
                >

                    <h2>
                        Meet the Engineers of Rexon Dev!
                    </h2>
                    <p>
                        We are not just developers and designers; we are a team of actual engineers driven by a shared passion for building robust and elegant digital solutions. For us, creativity personified is about applying a methodical, engineering mindset to every challenge, transforming your digital dreams into tangible realities.
                    </p>
                </motion.div>
            </div>
            <motion.div className={styles.ourEngineers}>
                {[
                    {
                        profileImage: "/profiles/joePP.jpg",
                        name: "Joseph Aneto",
                        role: "Full-Stack Engineer, Chief Executive Officer",
                        bio: "Joe, CEO and founder, blends technical expertise with creative vision. A full-stack developer skilled in front-end, back-end and web3 technologies, he leads the agency in building sleek, scalable apps. His passion for beautiful UI—and a love for anime—shapes the team’s culture and innovation."
                    },{
                        profileImage: "/profiles/divinePP.jpg",
                        name: "Divine Nwachukwu",
                        role: "Mobile Engineer, Chief Operations Officer",
                        bio: "Divine, COO and mobile software engineer, is passionate about crafting seamless mobile experiences. Skilled in Flutter, he focuses on performance optimization and intuitive design, ensuring our apps are not only functional but also delightful to use on any device."
                    },{
                        profileImage: "/profiles/umorenPP.jpg",
                        name: "Emmanuel Umoren",
                        role: "UI/UX Designer, Chief Product Officer",
                        bio: "Emmanuel, CPO and lead UI/UX engineer, combines a keen eye for design with a user-centric approach. Proficient in Figma, and user research methodologies, he ensures every project not only meets business goals but also delivers an exceptional user experience and best believe he's always ging to deliver."
                    },{
                        profileImage: "/profiles/milesPP.jpg",
                        name: "Henry Okoronkwo",
                        role: "Automation Engineer, Head of Marketing",
                        bio: "Henry, Head of Marketing and automation engineer, is passionate about leveraging technology to drive business growth. Skilled in marketing automation tools and data analytics, he ensures our campaigns are efficient, targeted, and impactful, helping us reach the right audience with the right message."
                    }
                ].map((engineers, idx)=>(
                    <ProfileCard
                        key={idx}
                        profileImage={engineers.profileImage}
                        name={engineers.name}
                        role={engineers.role}
                        bio={engineers.bio}
                        custom={idx}
                    />
                ))}
                
            </motion.div>
            <div>
                <Footer/>
            </div>
        </motion.div>
    )
}

export default AboutUs;
