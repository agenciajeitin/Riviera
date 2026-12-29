"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";
import { splitAndWrapLines, unwrapNodes, wrapNodes } from "@/lib/animations/splitText";

export interface KalmAnimationControls {
  playHeroEntrance: () => void;
  cleanup: () => void;
}

export function initKalmAnimations(root: HTMLElement): KalmAnimationControls {
  gsap.registerPlugin(ScrollTrigger);

  const cleanups: (() => void)[] = [];
  const heroRef: { fn: (() => void) | null } = { fn: null };
  let heroTriggered = false;

  const triggerHero = () => {
    heroTriggered = true;
    heroRef.fn?.();
  };

  // 1. Contrast color switcher across .section elements (--contrastcolor)
  const initialColor = "#FFF7F0";
  const activeColor = "#382718";
  const updateContrastColor = (section: Element) => {
    const color = section.classList.contains("nav--light") ? initialColor : activeColor;
    document.documentElement.style.setProperty("--contrastcolor", color);
  };
  document.documentElement.style.setProperty("--contrastcolor", initialColor);

  const ctx = gsap.context(() => {
    const sections = gsap.utils.toArray<HTMLElement>(".section", root);
    sections.forEach((section, index) => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 2%",
        end: "bottom 98%",
        onEnter: () => updateContrastColor(section),
        onLeaveBack: () => {
          const prev = sections[index - 1];
          if (prev) updateContrastColor(prev);
        },
      });
    });

    // 2. Navbar initial slide-down (Webflow IX2 a-18)
    const desktopNavbar = root.querySelector<HTMLElement>(".navbar__wrapper.desktop__content");
    if (desktopNavbar) {
      gsap.set(desktopNavbar, { yPercent: -100 });
    }

    // 3. Founder Quote scrubbed word color reveal
    const quoteHeading = root.querySelector<HTMLElement>(".quotes__heading");
    const quoteSection = root.querySelector<HTMLElement>(".quotes.section");
    if (quoteHeading && quoteSection) {
      const quoteSplit = new SplitType(quoteHeading, { types: "lines,words" });
      cleanups.push(() => quoteSplit.revert());

      const allWords = quoteHeading.querySelectorAll(".word");
      if (allWords.length > 0) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: quoteSection,
              start: "top 45%",
              end: "30% 25%",
              scrub: 1,
            },
          })
          .to(allWords, {
            color: "#38271833",
            duration: 3,
            stagger: 0.3,
            ease: "power3.inOut",
          })
          .to(allWords, {
            color: "#382718",
            duration: 3,
            stagger: 0.3,
            ease: "power3.inOut",
          });
      }
    }

    // 4. Our Story body paragraphs (IX2 a-19 & a-26)
    const storyTopText = root.querySelector<HTMLElement>(".our__story .body-text.top-text");
    const storyBottomText = root.querySelector<HTMLElement>(".our__story .body-text.bottom-text");
    if (storyTopText) {
      gsap.fromTo(
        storyTopText,
        { yPercent: 50, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.7,
          delay: 0.4,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: storyTopText,
            start: "top 92%",
            once: true,
          },
        }
      );
    }
    if (storyBottomText) {
      gsap.fromTo(
        storyBottomText,
        { yPercent: 50, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.7,
          delay: 0.55,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: storyBottomText,
            start: "top 92%",
            once: true,
          },
        }
      );
    }

    // 5. Our Services description & 3 staggered cards (IX2 a-21, a-22, a-23, a-28)
    const servicesDesc = root.querySelector<HTMLElement>(".our__service--description");
    if (servicesDesc) {
      gsap.fromTo(
        servicesDesc,
        { yPercent: 50, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          delay: 0.3,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: servicesDesc,
            start: "top 90%",
            once: true,
          },
        }
      );
    }

    const serviceCardSelectors = [
      { sel: ".our__service--item.service--item1", desktopDelay: 0.2, mobileDelay: 0 },
      { sel: ".our__service--item.service--item2", desktopDelay: 0.4, mobileDelay: 0.15 },
      { sel: ".our__service--item.service--item3", desktopDelay: 0.6, mobileDelay: 0.2 },
    ];

    const isMobileNow = window.innerWidth <= 767;
    serviceCardSelectors.forEach(({ sel, desktopDelay, mobileDelay }) => {
      const card = root.querySelector<HTMLElement>(sel);
      if (!card) return;
      gsap.fromTo(
        card,
        { yPercent: 50 },
        {
          yPercent: 0,
          duration: 0.7,
          delay: isMobileNow ? mobileDelay : desktopDelay,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: card,
            start: "top 95%",
            once: true,
          },
        }
      );
    });

    // 6. Testimonials subtitle reveal (IX2 a-29)
    const testimonialsDesc = root.querySelector<HTMLElement>(".testimonials--description");
    if (testimonialsDesc) {
      gsap.fromTo(
        testimonialsDesc,
        { yPercent: 50, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: ".testimonials",
            start: "top 80%",
            once: true,
          },
        }
      );
    }

    // 7. Results & Benefits Pinned 3-Stage Showcase + Dynamic SVG Connector (Script 18)
    const servicesElement = root.querySelector<HTMLElement>("#resultAndBenefit");
    if (servicesElement) {
      const serviceItems = servicesElement.querySelectorAll<HTMLElement>(".service__item");
      const svgContainer = servicesElement.querySelector<HTMLElement>(".svg1");
      const serviceDetails = servicesElement.querySelector<HTMLElement>(".service__details");
      const serviceDetailsItems = servicesElement.querySelectorAll<HTMLElement>(
        ".service__detail--wrapper .service__detail--item"
      );

      let svgElement: SVGSVGElement | null = null;
      let pathElement: SVGPathElement | null = null;

      const createDynamicPath = () => {
        if (window.innerWidth < 767 || !svgContainer || !serviceDetails) return;
        svgElement = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svgElement.setAttribute("class", "absolute path-connection");
        svgElement.setAttribute("width", "100%");
        svgElement.setAttribute("height", "100%");
        svgElement.setAttribute("viewBox", `0 0 ${window.innerWidth} ${window.innerHeight}`);
        svgElement.style.position = "absolute";
        svgElement.style.top = "0";
        svgElement.style.left = "0";
        svgElement.style.pointerEvents = "none";

        pathElement = document.createElementNS("http://www.w3.org/2000/svg", "path");
        pathElement.setAttribute("id", "dynamic-line");
        pathElement.setAttribute("stroke", "white");
        pathElement.setAttribute("stroke-opacity", "0.8");
        pathElement.setAttribute("stroke-width", "2");
        pathElement.setAttribute("stroke-dasharray", "6 6");
        pathElement.setAttribute("fill", "none");

        svgElement.appendChild(pathElement);
        servicesElement.appendChild(svgElement);
      };

      const updatePath = () => {
        if (window.innerWidth < 767 || !svgContainer || !serviceDetails || !svgElement || !pathElement) {
          return;
        }
        svgElement.setAttribute("viewBox", `0 0 ${window.innerWidth} ${window.innerHeight}`);
        const svg1Rect = svgContainer.getBoundingClientRect();
        const detailsRect = serviceDetails.getBoundingClientRect();
        const svgRect = svgElement.getBoundingClientRect();

        const startX = svg1Rect.left + svg1Rect.width / 2 - svgRect.left;
        const startY = svg1Rect.top + svg1Rect.height / 2 - svgRect.top;
        const endX = detailsRect.left - svgRect.left;
        const endY = detailsRect.top + detailsRect.height / 2 - svgRect.top;

        pathElement.setAttribute("d", `M${startX},${startY} L${endX},${endY}`);
      };

      if (serviceItems.length > 0) {
        const positions = [
          { top: 42, left: 30 },
          { top: 10, left: 36 },
          { top: 50, left: 30 },
        ];

        const servicesTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: servicesElement,
            start: "top top",
            end: () => `+=${servicesElement.offsetHeight * (serviceItems.length - 1)}`,
            scrub: 1,
            pin: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const progress = self.progress;
              const maxIndex = serviceItems.length - 1;
              const currentIndex = Math.min(Math.floor(progress * maxIndex), maxIndex);
              const nextIndex = Math.min(currentIndex + 1, maxIndex);
              const localProgress = progress * maxIndex - currentIndex;

              if (svgContainer) {
                const interpolatedTop = gsap.utils.interpolate(
                  positions[currentIndex].top,
                  positions[nextIndex].top,
                  localProgress
                );
                const interpolatedLeft = gsap.utils.interpolate(
                  positions[currentIndex].left,
                  positions[nextIndex].left,
                  localProgress
                );

                gsap.set(svgContainer, {
                  top: `${interpolatedTop}vh`,
                  left: `${interpolatedLeft}vw`,
                });
              }

              const baseYOffset = (100 / maxIndex) * progress * maxIndex;
              const yOffsetLimit = Math.min(baseYOffset, 75);
              const yOffset = Math.max(yOffsetLimit, 5);
              const stickyOffset = progress > 0 ? 7 * (1 - Math.exp(-5 * progress)) : 0;

              if (serviceDetails && window.innerWidth > 768) {
                serviceDetails.style.transform = `translateY(calc(${yOffset}% - ${stickyOffset}vw))`;
              }

              let itemOffset = -100 * progress * maxIndex;
              const minOffset = -100 * maxIndex + 5;
              if (currentIndex === maxIndex) {
                itemOffset = Math.max(itemOffset, minOffset);
              }

              serviceDetailsItems.forEach((dItem) => {
                dItem.style.transform = `translate3d(0px, ${itemOffset}%, 0px)`;
              });

              updatePath();
            },
          },
        });

        serviceItems.forEach((item, index) => {
          if (index !== serviceItems.length - 1) {
            gsap.set(item, { clipPath: "inset(0 0 0 0)" });
            servicesTimeline
              .set(serviceItems[index + 1], { clipPath: "inset(0 0 0 0)" })
              .to(
                item,
                {
                  clipPath: "inset(0% 0% 100% 0%)",
                  filter: "blur(0px)",
                  duration: 1,
                  ease: "power1.inOut",
                },
                index
              );
          }
        });

        createDynamicPath();
        updatePath();

        let resizeTimer: number | undefined;
        const onResize = () => {
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(updatePath, 100);
        };
        window.addEventListener("resize", onResize);
        cleanups.push(() => {
          window.clearTimeout(resizeTimer);
          window.removeEventListener("resize", onResize);
          svgElement?.remove();
        });
      }
    }

    // 8. Testimonials Desktop Infinite Vertical Marquee (IX2 a-31) vs Mobile Pinned Scrub (Script 20)
    const testimonialWrappers = root.querySelectorAll<HTMLElement>(".testimonial--rel-wrapper");
    if (window.innerWidth >= 768 && testimonialWrappers.length > 0) {
      gsap.fromTo(
        testimonialWrappers,
        { yPercent: 0 },
        {
          yPercent: -100,
          duration: 24,
          ease: "none",
          repeat: -1,
        }
      );
    } else if (window.innerWidth < 768) {
      const mobileTrack = root.querySelector<HTMLElement>(".div-block-55");
      if (mobileTrack) {
        const getScrollAmt = () => Math.max(0, mobileTrack.scrollHeight - window.innerHeight);
        gsap.to(mobileTrack, {
          y: () => -getScrollAmt(),
          ease: "none",
          scrollTrigger: {
            trigger: ".testimonials",
            start: "top top",
            end: () => `+=${getScrollAmt()}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      }
    }

    // 9. Our Gallery Pinned Horizontal Scroll (Script 19)
    const galleryTrack = root.querySelector<HTMLElement>(".our__gallery--rel");
    const gallerySection = root.querySelector<HTMLElement>(".our__gallery");
    if (galleryTrack && gallerySection) {
      const getGalleryScroll = () =>
        Math.max(0, galleryTrack.scrollWidth - window.innerWidth + 50);

      gsap.to(galleryTrack, {
        x: () => -getGalleryScroll(),
        ease: "none",
        scrollTrigger: {
          trigger: gallerySection,
          start: "top top",
          end: () => `+=${getGalleryScroll()}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    }

    // 10. Split-text Typography Choreography (Desktop vs Mobile)
    if (window.innerWidth > 767) {
      // --- Desktop Hero ---
      const heroMain = root.querySelector<HTMLElement>(".hero__banner--main");
      const heroSub = root.querySelector<HTMLElement>(".hero__banner--sub .heading");

      let heroChars: HTMLElement[] = [];
      let heroSubLines: HTMLElement[] = [];

      if (heroMain) {
        const splitMain = new SplitType(heroMain, { types: "chars", tagName: "span" });
        cleanups.push(() => splitMain.revert());
        heroMain.style.fontKerning = "none";
        heroMain.style.width = "fit-content";
        heroChars = (splitMain.chars ?? []) as HTMLElement[];
        heroChars.forEach((char) => {
          char.style.marginRight = "0.3vw";
        });
      }

      if (heroSub) {
        const trackedSub = splitAndWrapLines(heroSub, "line-wrapper", {
          types: "lines",
          tagName: "span",
        });
        if (trackedSub) {
          cleanups.push(trackedSub.revert);
          heroSubLines = (trackedSub.instance.lines ?? []) as HTMLElement[];
        }
      }

      heroRef.fn = () => {
        if (desktopNavbar) {
          gsap.to(desktopNavbar, {
            yPercent: 0,
            duration: 1,
            delay: 0.2,
            ease: "power2.inOut",
          });
        }
        if (heroSub && heroSubLines.length > 0) {
          heroSub.style.opacity = "1";
          gsap.fromTo(
            heroSubLines,
            { y: "10vh", autoAlpha: 0 },
            {
              duration: 1,
              y: 0,
              opacity: 1,
              autoAlpha: 1,
              ease: "power1.inOut",
              stagger: { each: 0.3 },
            }
          );
        }
        if (heroMain && heroChars.length > 0) {
          heroMain.style.opacity = "1";
          gsap.fromTo(
            heroChars,
            { y: "40vh" },
            {
              duration: 1,
              y: 0,
              stagger: 0.08,
              ease: "power3.out",
            }
          );
        }
      };

      // --- Desktop About Us ("WHERE BEAUTY MEETS NATURE") ---
      const heading1 = root.querySelector<HTMLElement>(".desktop__content .about__us--heading");
      const heading2 = root.querySelector<HTMLElement>(
        ".desktop__content .about__us--heading.inside--spread:not(.last--heading)"
      );
      const heading3 = root.querySelector<HTMLElement>(
        ".desktop__content .about__us--heading.inside--spread.last--heading"
      );
      const headingAT = root.querySelector<HTMLElement>(
        ".desktop__content .about__us--spread-text .heading-3"
      );
      const aboutImage = root.querySelector<HTMLElement>(
        ".desktop__content .about__us--spread .image-3"
      );
      const aboutParagraph = root.querySelector<HTMLElement>(
        ".desktop__content .about__us--spread-text .paragraph-2"
      );

      if (heading1 && heading2 && heading3 && headingAT) {
        const s1 = new SplitType(heading1, { types: "chars" });
        const s2 = new SplitType(heading2, { types: "chars" });
        const s3 = new SplitType(heading3, { types: "chars", tagName: "span" });
        const sAT = splitAndWrapLines(headingAT, "line-wrapper", {
          types: "lines",
          tagName: "span",
        });

        cleanups.push(() => {
          s1.revert();
          s2.revert();
          s3.revert();
          sAT?.revert();
        });

        const lineAT = (sAT?.instance.lines ?? []) as HTMLElement[];
        lineAT.forEach((l) => {
          l.style.transform = "translateY(10vh)";
        });

        if (aboutImage) {
          gsap.set(aboutImage, { clipPath: "inset(0 100% 0 0)" });
        }

        ScrollTrigger.create({
          trigger: ".about__us",
          start: "top 65%",
          once: true,
          onEnter: () => {
            if (aboutImage) {
              gsap.to(aboutImage, {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.5,
                ease: "power1.inOut",
                delay: 0.3,
              });
            }

            heading1.style.opacity = "1";
            heading2.style.opacity = "0";
            heading3.style.opacity = "0";

            const tl = gsap.timeline();
            tl.fromTo(
              s1.chars ?? [],
              { y: "20vh", autoAlpha: 0 },
              { duration: 1, y: 0, autoAlpha: 1, stagger: 0.05 }
            )
              .fromTo(
                s2.chars ?? [],
                { y: "20vh", autoAlpha: 0 },
                {
                  duration: 1,
                  y: 0,
                  autoAlpha: 1,
                  stagger: 0.05,
                  onStart: () => {
                    heading2.style.opacity = "1";
                  },
                },
                "-=0.8"
              )
              .fromTo(
                s3.chars ?? [],
                { y: "20vh", autoAlpha: 0 },
                {
                  duration: 1,
                  y: 0,
                  autoAlpha: 1,
                  stagger: 0.05,
                  onStart: () => {
                    heading3.style.opacity = "1";
                    gsap.fromTo(
                      lineAT,
                      { y: "10vh", autoAlpha: 0, opacity: 0 },
                      {
                        duration: 1,
                        y: 0,
                        opacity: 1,
                        autoAlpha: 1,
                        ease: "power1.inOut",
                        stagger: { each: 0.3 },
                      }
                    );
                    if (aboutParagraph) {
                      gsap.fromTo(
                        aboutParagraph,
                        { y: "10vh", opacity: 0 },
                        { y: 0, duration: 1, opacity: 1, ease: "power1.inOut" }
                      );
                    }
                  },
                },
                "-=0.8"
              );
          },
        });
      }

      // --- Desktop Our Story heading ---
      const headingDS = root.querySelector<HTMLElement>(".our__story--right .heading-8");
      if (headingDS) {
        const trackedDS = splitAndWrapLines(headingDS, "line-wrapperDS", {
          types: "lines",
          tagName: "span",
        });
        if (trackedDS) {
          cleanups.push(trackedDS.revert);
          const lines = (trackedDS.instance.lines ?? []) as HTMLElement[];
          gsap.fromTo(
            lines,
            { y: "10vh", autoAlpha: 0 },
            {
              duration: 1,
              y: 0,
              opacity: 1,
              autoAlpha: 1,
              ease: "power1.inOut",
              stagger: { each: 0.3 },
              scrollTrigger: { trigger: ".our__story", start: "top 75%", once: true },
            }
          );
        }
      }

      // --- Desktop Our Services heading ---
      const headingOS = root.querySelector<HTMLElement>(".our__services .our__service--heading");
      if (headingOS) {
        const trackedOS = splitAndWrapLines(headingOS, "line-wrapperOS", {
          types: "lines",
          tagName: "span",
        });
        if (trackedOS) {
          cleanups.push(trackedOS.revert);
          const lines = (trackedOS.instance.lines ?? []) as HTMLElement[];
          gsap.fromTo(
            lines,
            { y: "10vh", autoAlpha: 0 },
            {
              duration: 0.8,
              y: 0,
              opacity: 1,
              autoAlpha: 1,
              ease: "power1.inOut",
              stagger: { each: 0.3 },
              scrollTrigger: { trigger: ".our__services", start: "top 80%", once: true },
            }
          );
        }
      }

      // --- Desktop Testimonials heading ---
      const headingTS = root.querySelector<HTMLElement>(".testimonials .testimonials__heading");
      if (headingTS) {
        const trackedTS = splitAndWrapLines(headingTS, "line-wrapperTS", {
          types: "lines",
          tagName: "span",
        });
        if (trackedTS) {
          cleanups.push(trackedTS.revert);
          const lines = (trackedTS.instance.lines ?? []) as HTMLElement[];
          gsap.fromTo(
            lines,
            { y: "10vh", autoAlpha: 0 },
            {
              duration: 1,
              y: 0,
              opacity: 1,
              autoAlpha: 1,
              ease: "power1.inOut",
              stagger: { each: 0.3 },
              scrollTrigger: { trigger: ".testimonials", start: "top 80%", once: true },
            }
          );
        }
      }

      // --- Desktop Footer giant wordmark + divider line + booking card ---
      const footerHeading = root.querySelector<HTMLElement>(".footer__heading.desktop__content");
      const footerLine = root.querySelector<HTMLElement>(".footer__section--line");
      const footerRightCard = root.querySelector<HTMLElement>(".footer__content--right");

      if (footerLine) {
        gsap.set(footerLine, { width: "0vw" });
      }
      if (footerRightCard) {
        gsap.set(footerRightCard, { yPercent: 100 });
      }

      if (footerHeading) {
        const footerSplit = new SplitType(footerHeading, { types: "words,chars" });
        const specialLogo = footerHeading.querySelector<HTMLElement>(".footer__moment--special-logo");
        const words = (footerSplit.words ?? []) as HTMLElement[];
        let spaceDiv: HTMLElement | null = null;
        if (words.length > 1) {
          spaceDiv = document.createElement("div");
          spaceDiv.innerHTML = "&nbsp;";
          spaceDiv.classList.add("space-div");
          words[0].after(spaceDiv);
        }
        footerHeading.style.fontKerning = "none";
        footerHeading.style.width = "fit-content";

        const rawChars = ((footerSplit.chars ?? []) as HTMLElement[]).filter(
          (c) => !specialLogo?.contains(c)
        );
        const charsFooter = [...rawChars];
        if (specialLogo) {
          charsFooter.splice(5, 0, specialLogo);
        }

        cleanups.push(() => {
          spaceDiv?.remove();
          footerSplit.revert();
        });

        ScrollTrigger.create({
          trigger: ".footer__section",
          start: "top 80%",
          once: true,
          onEnter: () => {
            footerHeading.style.opacity = "1";
            gsap.fromTo(
              charsFooter,
              { y: "30vh" },
              { duration: 1, y: 0, stagger: 0.08, ease: "power3.out" }
            );
            if (footerLine) {
              gsap.to(footerLine, { width: "100vw", duration: 2, ease: "power2.inOut" });
            }
            if (footerRightCard) {
              gsap.to(footerRightCard, {
                yPercent: 0,
                duration: 1.5,
                delay: 0.5,
                ease: "power2.inOut",
              });
            }
          },
        });
      }
    } else {
      // --- Mobile Animations (<= 767px) ---
      const heroMain = root.querySelector<HTMLElement>(".hero__banner--main");
      const heroSub = root.querySelector<HTMLElement>(".hero__banner--sub .heading");
      const aboutUsHeading = root.querySelector<HTMLElement>(".mobile__content .about__us--heading");
      const spreadTextHeading = root.querySelector<HTMLElement>(
        ".mobile__content .about__us--spread-text .heading-3"
      );
      const aboutImage = root.querySelector<HTMLElement>(
        ".mobile__content .about__us--spread .image-3"
      );
      const ourStoryHeading = root.querySelector<HTMLElement>(".mobile__content .heading-8");
      const ourServicesHeading = root.querySelector<HTMLElement>(
        ".our__services .our__service--heading"
      );
      const footerHeading = root.querySelector<HTMLElement>(
        ".footer__heading--wrapper.mobile__content .footer__heading"
      );
      const footerLine = root.querySelector<HTMLElement>(".footer__section--line");

      let heroWords: HTMLElement[] = [];
      let heroSubLines: HTMLElement[] = [];

      if (heroMain) {
        const splitMain = new SplitType(heroMain, { types: "words" });
        const wrappers = wrapNodes((splitMain.words ?? []) as HTMLElement[], "line-wrapperMain");
        heroWords = (splitMain.words ?? []) as HTMLElement[];
        cleanups.push(() => {
          unwrapNodes(wrappers);
          splitMain.revert();
        });
      }

      if (heroSub) {
        const tracked = splitAndWrapLines(heroSub, "line-wrapperS", {
          types: "lines",
          tagName: "span",
        });
        if (tracked) {
          cleanups.push(tracked.revert);
          heroSubLines = (tracked.instance.lines ?? []) as HTMLElement[];
        }
      }

      heroRef.fn = () => {
        if (heroMain) {
          heroMain.style.opacity = "1";
          gsap.fromTo(
            heroWords,
            { y: "40vh" },
            { duration: 1, y: 0, stagger: 0.1, ease: "power3.out" }
          );
        }
        if (heroSub) {
          heroSub.style.opacity = "1";
          gsap.fromTo(
            heroSubLines,
            { y: "20vh" },
            { duration: 1, y: 0, stagger: 0.1, ease: "power3.out" }
          );
        }
      };

      if (aboutUsHeading && spreadTextHeading) {
        const sAU = splitAndWrapLines(aboutUsHeading, "line-wrapperChar", { types: "lines" });
        const sST = splitAndWrapLines(spreadTextHeading, "line-wrapper", {
          types: "lines",
          tagName: "span",
        });
        if (sAU) cleanups.push(sAU.revert);
        if (sST) cleanups.push(sST.revert);

        if (aboutImage) gsap.set(aboutImage, { clipPath: "inset(0 100% 0 0)" });

        ScrollTrigger.create({
          trigger: ".about__us",
          start: "top 70%",
          once: true,
          onEnter: () => {
            aboutUsHeading.style.opacity = "1";
            gsap.fromTo(
              sAU?.instance.lines ?? [],
              { y: "20vh", autoAlpha: 0 },
              { duration: 1, y: 0, autoAlpha: 1, stagger: 0.05 }
            );
            gsap.fromTo(
              sST?.instance.lines ?? [],
              { y: "10vh", autoAlpha: 0 },
              { duration: 1, y: 0, autoAlpha: 1, ease: "power1.inOut", stagger: { each: 0.3 } }
            );
            gsap.fromTo(
              ".mobile__content .about__us--spread-text .paragraph-2",
              { y: "10vh", opacity: 0 },
              { y: 0, duration: 1, opacity: 1, ease: "power1.inOut" }
            );
            if (aboutImage) {
              gsap.to(aboutImage, {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.5,
                ease: "power1.inOut",
                delay: 0.3,
              });
            }
          },
        });
      }

      if (ourStoryHeading) {
        const sOS = splitAndWrapLines(ourStoryHeading, "line-wrapperDS", {
          types: "lines",
          tagName: "span",
        });
        if (sOS) {
          cleanups.push(sOS.revert);
          gsap.fromTo(
            sOS.instance.lines ?? [],
            { y: "10vh", autoAlpha: 0 },
            {
              duration: 1,
              y: 0,
              opacity: 1,
              autoAlpha: 1,
              ease: "power1.inOut",
              stagger: { each: 0.3 },
              scrollTrigger: { trigger: ".our__story", start: "top 80%", once: true },
            }
          );
        }
      }

      if (ourServicesHeading) {
        ourServicesHeading.style.opacity = "0";
        const sSvc = splitAndWrapLines(ourServicesHeading, "line-wrapperOS", {
          types: "lines",
          tagName: "span",
        });
        if (sSvc) {
          cleanups.push(sSvc.revert);
          ScrollTrigger.create({
            trigger: ".our__services",
            start: "top 80%",
            once: true,
            onEnter: () => {
              ourServicesHeading.style.opacity = "1";
              gsap.fromTo(
                sSvc.instance.lines ?? [],
                { y: "10vh", autoAlpha: 0 },
                {
                  duration: 0.8,
                  y: 0,
                  opacity: 1,
                  autoAlpha: 1,
                  ease: "power1.inOut",
                  stagger: { each: 0.3 },
                }
              );
            },
          });
        }
      }

      if (footerLine) gsap.set(footerLine, { width: "0vw" });
      if (footerHeading) {
        footerHeading.style.opacity = "0";
        const sFt = new SplitType(footerHeading, { types: "lines,chars" });
        const specialLogo = footerHeading.querySelector<HTMLElement>(".footer__moment--special-logo");
        const wrappers = wrapNodes((sFt.lines ?? []) as HTMLElement[], "line-wrapperChar");
        cleanups.push(() => {
          unwrapNodes(wrappers);
          sFt.revert();
        });

        const rawChars = ((sFt.chars ?? []) as HTMLElement[]).filter(
          (c) => !specialLogo?.contains(c)
        );
        const charsFooter = [...rawChars];
        if (specialLogo) charsFooter.splice(5, 0, specialLogo);

        ScrollTrigger.create({
          trigger: ".footer__section",
          start: "top 80%",
          once: true,
          onEnter: () => {
            footerHeading.style.opacity = "1";
            charsFooter.forEach((char, idx) => {
              const isLogo = char.classList.contains("footer__moment--special-logo");
              gsap.fromTo(
                char,
                { y: "30vh" },
                {
                  duration: 1,
                  y: isLogo ? "-3.5vw" : 0,
                  ease: "power3.out",
                  delay: idx * 0.08,
                }
              );
            });
            if (footerLine) {
              gsap.to(footerLine, { width: "100vw", duration: 2, ease: "power2.inOut" });
            }
          },
        });
      }
    }

    // Refresh ScrollTrigger once fonts and images settle
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 600);
    cleanups.push(() => window.clearTimeout(refreshTimer));
  }, root);

  if (heroTriggered) {
    heroRef.fn?.();
  }

  return {
    playHeroEntrance: triggerHero,
    cleanup: () => {
      ctx.revert();
      cleanups.forEach((fn) => fn());
    },
  };
}
